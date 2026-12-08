"""
AegisEye — Camera Discovery

Finds cameras the system can use, without any extra packages:

1. ONVIF WS-Discovery: sends a SOAP "Probe" to the multicast group
   239.255.255.250:3702 and collects the device service addresses (XAddrs)
   that IP cameras answer with.
2. RTSP / HTTP port scan: checks every host on the local /24 subnet for the
   usual camera ports (554 and 8554 for RTSP, 8080 for phone apps such as
   IP Webcam). An RTSP "OPTIONS" request confirms that a port really talks RTSP.
3. USB / built-in cameras: opens OpenCV indices 0..N and keeps the ones that
   return a frame.

Every camera found gets a stable ``source_key`` (for example ``usb:0`` or
``rtsp:192.168.1.20:554``) so the caller can tell which cameras are already
registered in camera_locations.json and which are new.
"""

import ipaddress
import os
import re
import socket
import uuid
from concurrent.futures import ThreadPoolExecutor

WS_DISCOVERY_ADDR = ("239.255.255.250", 3702)
RTSP_PORTS = (554, 8554)
HTTP_CAMERA_PORTS = (8080,)

_PROBE_TEMPLATE = """<?xml version="1.0" encoding="UTF-8"?>
<e:Envelope xmlns:e="http://www.w3.org/2003/05/soap-envelope"
            xmlns:w="http://schemas.xmlsoap.org/ws/2004/08/addressing"
            xmlns:d="http://schemas.xmlsoap.org/ws/2005/04/discovery"
            xmlns:dn="http://www.onvif.org/ver10/network/wsdl">
  <e:Header>
    <w:MessageID>uuid:{msg_id}</w:MessageID>
    <w:To e:mustUnderstand="true">urn:schemas-xmlsoap-org:ws:2005:04:discovery</w:To>
    <w:Action e:mustUnderstand="true">http://schemas.xmlsoap.org/ws/2005/04/discovery/Probe</w:Action>
  </e:Header>
  <e:Body>
    <d:Probe><d:Types>dn:NetworkVideoTransmitter</d:Types></d:Probe>
  </e:Body>
</e:Envelope>"""

_XADDRS_RE = re.compile(r"<[^>]*XAddrs>([^<]+)</[^>]*XAddrs>", re.IGNORECASE)
_SCOPES_RE = re.compile(r"<[^>]*Scopes>([^<]+)</[^>]*Scopes>", re.IGNORECASE)


# ── Helpers ────────────────────────────────────────────────────────────

def get_local_ip():
    """Return this machine's LAN IPv4 address (no packets are actually sent)."""
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))
        return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        s.close()


def _onvif_name_from_scopes(scopes):
    """ONVIF scopes look like onvif://www.onvif.org/name/Hikvision_DS-2CD ..."""
    for part in scopes.split():
        for key in ("/name/", "/hardware/"):
            if key in part:
                return part.split(key, 1)[1].replace("_", " ").replace("%20", " ")
    return None


# ── 1. ONVIF WS-Discovery ──────────────────────────────────────────────

def discover_onvif(timeout=3.0):
    """Multicast an ONVIF Probe and return the cameras that answer."""
    found = {}
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM, socket.IPPROTO_UDP)
    try:
        sock.setsockopt(socket.IPPROTO_IP, socket.IP_MULTICAST_TTL, 2)
        sock.settimeout(timeout)
        probe = _PROBE_TEMPLATE.format(msg_id=uuid.uuid4()).encode("utf-8")
        sock.sendto(probe, WS_DISCOVERY_ADDR)
        while True:
            try:
                data, (ip, _port) = sock.recvfrom(65535)
            except socket.timeout:
                break
            text = data.decode("utf-8", errors="ignore")
            xaddrs = _XADDRS_RE.search(text)
            scopes = _SCOPES_RE.search(text)
            name = _onvif_name_from_scopes(scopes.group(1)) if scopes else None
            found[ip] = {
                "type": "onvif",
                "source_key": f"onvif:{ip}",
                "ip": ip,
                "name": name or f"ONVIF camera {ip}",
                "onvif_service": xaddrs.group(1).split()[0] if xaddrs else None,
                # Most ONVIF cameras also serve RTSP on 554; the exact stream
                # path differs by brand, so the user confirms it in the popup.
                "url": f"rtsp://{ip}:554/",
            }
    except OSError as e:
        print(f"⚠️ ONVIF discovery failed: {e}")
    finally:
        sock.close()
    return list(found.values())


# ── 2. RTSP / HTTP port scan ───────────────────────────────────────────

def _port_open(ip, port, timeout):
    try:
        with socket.create_connection((ip, port), timeout=timeout):
            return True
    except OSError:
        return False


def _is_rtsp(ip, port, timeout):
    """Send an RTSP OPTIONS request; a real RTSP server answers 'RTSP/1.0 ...'."""
    try:
        with socket.create_connection((ip, port), timeout=timeout) as s:
            s.settimeout(timeout)
            s.sendall(f"OPTIONS rtsp://{ip}:{port}/ RTSP/1.0\r\nCSeq: 1\r\n\r\n".encode())
            return s.recv(64).startswith(b"RTSP/")
    except OSError:
        return False


def _scan_host(ip, timeout):
    results = []
    for port in RTSP_PORTS:
        if _port_open(ip, port, timeout) and _is_rtsp(ip, port, timeout * 2):
            results.append({
                "type": "rtsp",
                "source_key": f"rtsp:{ip}:{port}",
                "ip": ip,
                "port": port,
                "name": f"RTSP camera {ip}:{port}",
                "url": f"rtsp://{ip}:{port}/",
            })
    for port in HTTP_CAMERA_PORTS:
        if _port_open(ip, port, timeout):
            results.append({
                "type": "http",
                "source_key": f"http:{ip}:{port}",
                "ip": ip,
                "port": port,
                "name": f"Phone / HTTP camera {ip}:{port}",
                "url": f"http://{ip}:{port}/video",
            })
    return results


def scan_network(subnet=None, timeout=0.4, workers=128):
    """Scan every host in the local /24 (or the given subnet) for camera ports."""
    local_ip = get_local_ip()
    if subnet is None:
        if local_ip.startswith("127."):
            return []
        subnet = ipaddress.ip_network(f"{local_ip}/24", strict=False)
    else:
        subnet = ipaddress.ip_network(subnet, strict=False)

    hosts = [str(h) for h in subnet.hosts() if str(h) != local_ip]
    found = []
    with ThreadPoolExecutor(max_workers=workers) as pool:
        for results in pool.map(lambda ip: _scan_host(ip, timeout), hosts):
            found.extend(results)
    return found


# ── 3. USB / built-in cameras ──────────────────────────────────────────

def scan_usb(max_index=4):
    """Open OpenCV indices 0..max_index-1 and keep the ones that give a frame."""
    try:
        import cv2
    except ImportError:
        return []
    backend = cv2.CAP_DSHOW if os.name == "nt" else cv2.CAP_ANY
    found = []
    for idx in range(max_index):
        cap = cv2.VideoCapture(idx, backend)
        try:
            if cap.isOpened():
                ok, frame = cap.read()
                if ok and frame is not None:
                    h, w = frame.shape[:2]
                    found.append({
                        "type": "usb",
                        "source_key": f"usb:{idx}",
                        "index": idx,
                        "name": f"USB / built-in camera {idx}",
                        "url": str(idx),
                        "resolution": f"{w}x{h}",
                    })
        finally:
            cap.release()
    return found


# ── Combined ───────────────────────────────────────────────────────────

def discover_all(include_usb=True, include_onvif=True, include_scan=True):
    """Run every discovery method and merge the results.

    An ONVIF camera that also showed up in the port scan is kept once, as ONVIF,
    with the confirmed RTSP port copied over.
    """
    cameras = []
    if include_usb:
        cameras += scan_usb()
    onvif = discover_onvif() if include_onvif else []
    scanned = scan_network() if include_scan else []

    onvif_ips = {c["ip"]: c for c in onvif}
    for cam in scanned:
        if cam["type"] == "rtsp" and cam["ip"] in onvif_ips:
            onvif_ips[cam["ip"]]["url"] = cam["url"]
            continue
        cameras.append(cam)
    cameras += onvif
    return cameras


def registered_source_keys(registered):
    """Source keys already present in camera_locations.json entries."""
    keys = set()
    for entry in registered:
        if entry.get("source_key"):
            keys.add(entry["source_key"])
        url = str(entry.get("url", ""))
        if url.isdigit():
            keys.add(f"usb:{url}")
            continue
        m = re.match(r"(rtsp|http)s?://(?:[^@/]*@)?([^:/]+)(?::(\d+))?", url)
        if m:
            scheme, host, port = m.groups()
            port = port or ("554" if scheme == "rtsp" else "80")
            keys.add(f"{scheme}:{host}:{port}")
            keys.add(f"onvif:{host}")
    return keys


def find_new_cameras(registered, **kwargs):
    """Discover cameras and return only the ones not registered yet."""
    known = registered_source_keys(registered)
    return [c for c in discover_all(**kwargs) if c["source_key"] not in known]


if __name__ == "__main__":
    for cam in discover_all():
        print(f"{cam['source_key']:<28} {cam['name']}  ->  {cam['url']}")
