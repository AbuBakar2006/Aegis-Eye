"""
Step 5 — Emergency Alert (F5)
Sends the accident alert on two channels:
  - Email (Gmail SMTP): HTML message with the PDF report and blackbox clip attached
  - SMS (Twilio): short text with camera, location and map link

All credentials come from the project-root .env file (see .env.example) or
environment variables, never from this file. A channel whose settings are
missing is skipped and the alert is printed to the console instead.
"""

import os
import re
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.application import MIMEApplication

import config

# Gmail rejects messages over 25 MB; leave room for encoding overhead.
MAX_ATTACHMENT_BYTES = 18 * 1024 * 1024

_E164 = re.compile(r"^\+[1-9]\d{6,14}$")


# ── Settings checks ────────────────────────────────────────

def missing_email_settings() -> list:
    missing = []
    if not config.GMAIL_USER:
        missing.append("GMAIL_USER")
    if not config.GMAIL_APP_PASSWORD:
        missing.append("GMAIL_APP_PASSWORD")
    if not config.ALERT_EMAIL_TO:
        missing.append("ALERT_EMAIL_TO")
    return missing


def missing_sms_settings() -> list:
    missing = []
    if not config.TWILIO_SID:
        missing.append("TWILIO_ACCOUNT_SID")
    if not config.TWILIO_TOKEN:
        missing.append("TWILIO_AUTH_TOKEN")
    if not config.TWILIO_FROM:
        missing.append("TWILIO_FROM_NUMBER")
    if not config.EMERGENCY_CONTACTS:
        missing.append("EMERGENCY_CONTACTS")
    return missing


# ── Shared event fields ────────────────────────────────────

def _details(event: dict) -> dict:
    """Pulls the fields both channels need, tolerating missing keys."""
    gps = event.get("gps") or {}
    lat, lng = gps.get("lat"), gps.get("lng")
    if lat is not None and lng is not None:
        coords = f"{lat}, {lng}"
        default_map = f"https://maps.google.com/?q={lat},{lng}"
    else:
        coords = "Unknown"
        default_map = ""

    vehicles = event.get("vehicles") or []
    return {
        "severity": event.get("severity", "Unknown"),
        "vehicles": ", ".join(str(v) for v in vehicles) if vehicles else "Unknown",
        "camera": event.get("camera_name") or event.get("camera_id") or "Unknown",
        "location": event.get("location") or "",
        "coords": coords,
        "maps_url": event.get("maps_url") or default_map,
        "timestamp": event.get("timestamp", "Unknown"),
        "confidence": event.get("confidence"),
    }


# ── Email ──────────────────────────────────────────────────

def _attach(msg, path, subtype):
    if not path or not os.path.exists(path):
        return
    size = os.path.getsize(path)
    if size > MAX_ATTACHMENT_BYTES:
        print(f"[ALERT] {os.path.basename(path)} is {size // (1024 * 1024)} MB, "
              f"too large for email; not attached.")
        return
    with open(path, "rb") as f:
        part = MIMEApplication(f.read(), _subtype=subtype)
    part.add_header("Content-Disposition", "attachment", filename=os.path.basename(path))
    msg.attach(part)


def build_email(event: dict, pdf_path: str = None, clip_path: str = None) -> MIMEMultipart:
    d = _details(event)
    color = {"High": "#e74c3c", "Medium": "#f39c12", "Low": "#27ae60"}.get(d["severity"], "#333")
    location_row = (
        f"""<tr><td style="padding: 8px 0; color: #666;"><b>Address</b></td>
                    <td style="padding: 8px 0;">{d['location']}</td></tr>"""
        if d["location"] else ""
    )
    map_button = (
        f"""<a href="{d['maps_url']}" style="display: inline-block; margin-top: 14px; padding: 10px 20px;
               background: {color}; color: white; text-decoration: none; border-radius: 5px;
               font-weight: bold;">View on Google Maps</a>"""
        if d["maps_url"] else ""
    )

    html = f"""
    <div style="font-family: Arial, sans-serif; max-width: 500px; border: 2px solid {color}; border-radius: 8px; overflow: hidden;">
        <div style="background: {color}; color: white; padding: 14px 20px;">
            <h2 style="margin: 0;">AegisEye — Accident Alert</h2>
        </div>
        <div style="padding: 20px;">
            <table style="width: 100%; border-collapse: collapse;">
                <tr><td style="padding: 8px 0; color: #666;"><b>Severity</b></td>
                    <td style="padding: 8px 0;"><b style="color: {color};">{d['severity']}</b></td></tr>
                <tr><td style="padding: 8px 0; color: #666;"><b>Vehicles</b></td>
                    <td style="padding: 8px 0;">{d['vehicles']}</td></tr>
                <tr><td style="padding: 8px 0; color: #666;"><b>Camera</b></td>
                    <td style="padding: 8px 0;">{d['camera']}</td></tr>
                {location_row}
                <tr><td style="padding: 8px 0; color: #666;"><b>Location</b></td>
                    <td style="padding: 8px 0;">{d['coords']}</td></tr>
                <tr><td style="padding: 8px 0; color: #666;"><b>Time</b></td>
                    <td style="padding: 8px 0;">{d['timestamp']}</td></tr>
            </table>
            {map_button}
            <p style="margin-top: 16px; color: #333;"><b>Respond immediately.</b></p>
        </div>
        <div style="background: #f5f5f5; padding: 12px 20px; border-top: 1px solid #ddd;">
            <p style="margin: 0; font-size: 12px; color: #999; text-align: center;">
                Automated alert generated by <b>AegisEye</b> — Real-Time Accident Detection System<br>
            </p>
        </div>
    </div>
    """

    msg = MIMEMultipart()
    msg["Subject"] = f"ACCIDENT ALERT — {d['severity']} Severity — {d['camera']}"
    msg["From"] = config.GMAIL_USER
    msg["To"] = ", ".join(config.ALERT_EMAIL_TO)
    msg.attach(MIMEText(html, "html"))
    _attach(msg, pdf_path, "pdf")
    _attach(msg, clip_path, "mp4")
    return msg


def send_email(event: dict, pdf_path: str = None, clip_path: str = None) -> str:
    """Returns "sent", "disabled" or "error: ..."."""
    if not config.EMAIL_ENABLED:
        print("[ALERT] Email switched off (EMAIL_ENABLED=false).")
        return "disabled"
    missing = missing_email_settings()
    if missing:
        print(f"[ALERT] Email not configured (missing in .env: {', '.join(missing)}).")
        return "disabled"

    msg = build_email(event, pdf_path, clip_path)
    try:
        with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=30) as server:
            server.login(config.GMAIL_USER, config.GMAIL_APP_PASSWORD)
            server.send_message(msg)
        print(f"[ALERT] Email sent to {len(config.ALERT_EMAIL_TO)} recipient(s).")
        return "sent"
    except Exception as e:
        print(f"[ALERT] Email failed: {e}")
        return f"error: {e}"


# ── SMS ────────────────────────────────────────────────────

def build_sms(event: dict) -> str:
    d = _details(event)
    conf = d["confidence"]
    conf_text = f" ({conf:.0%} confidence)" if isinstance(conf, (int, float)) else ""
    lines = [
        "AegisEye ACCIDENT ALERT",
        f"Camera: {d['camera']}",
        f"Severity: {d['severity']}{conf_text}",
        f"Vehicles: {d['vehicles']}",
    ]
    if d["location"]:
        lines.append(f"Address: {d['location']}")
    lines.append(f"Location: {d['coords']}")
    if d["maps_url"]:
        lines.append(f"Map: {d['maps_url']}")
    lines.append(f"Time: {d['timestamp']}")
    return "\n".join(lines)


def send_sms(event: dict) -> dict:
    """
    Sends the SMS to every number in EMERGENCY_CONTACTS.
    Returns {"status": "sent" | "partial" | "failed" | "disabled",
             "sent": [(number, sid), ...], "failed": [(number, error), ...]}
    """
    body = build_sms(event)
    if not config.SMS_ENABLED:
        print("[ALERT] SMS switched off (SMS_ENABLED=false).")
        return {"status": "disabled", "sent": [], "failed": []}
    missing = missing_sms_settings()
    if missing:
        print(f"[ALERT] SMS not configured (missing in .env: {', '.join(missing)}). "
              f"Would send:\n{body}")
        return {"status": "disabled", "sent": [], "failed": [], "missing": missing}

    try:
        from twilio.rest import Client
    except ImportError:
        print("[ALERT] twilio package not installed. Run: pip install twilio")
        return {"status": "failed", "sent": [],
                "failed": [(n, "twilio not installed") for n in config.EMERGENCY_CONTACTS]}

    client = Client(config.TWILIO_SID, config.TWILIO_TOKEN)
    sent, failed = [], []
    for number in config.EMERGENCY_CONTACTS:
        if not _E164.match(number):
            failed.append((number, "not in E.164 format, e.g. +923001234567"))
            continue
        try:
            msg = client.messages.create(body=body, from_=config.TWILIO_FROM, to=number)
            sent.append((number, msg.sid))
        except Exception as e:  # one bad number must not block the others
            failed.append((number, str(e)))

    for number, err in failed:
        print(f"[ALERT] SMS to {number} failed: {err}")
    if sent:
        print(f"[ALERT] SMS sent to {len(sent)} contact(s).")

    status = "sent" if not failed else ("partial" if sent else "failed")
    return {"status": status, "sent": sent, "failed": failed}


# ── Both channels ──────────────────────────────────────────

def send_alert(event: dict, pdf_path: str = None, clip_path: str = None) -> dict:
    """
    Sends the email and the SMS. One channel failing never stops the other.
    Returns {"email": "sent" | "disabled" | "error: ...", "sms": {...send_sms result}}
    """
    return {
        "email": send_email(event, pdf_path=pdf_path, clip_path=clip_path),
        "sms": send_sms(event),
    }


def summary(result: dict) -> str:
    """One-line status for the console, e.g. "email sent, SMS sent (2)"."""
    sms = result.get("sms", {})
    sms_text = sms.get("status", "unknown")
    if sms.get("sent"):
        sms_text += f" ({len(sms['sent'])})"
    return f"email {result.get('email', 'unknown')}, SMS {sms_text}"
