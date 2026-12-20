import type { AlertEntry, Breakdown, Camera, ClipRequest, Incident, LogEntry, Settings, Status, User, VehicleHit } from '../types';

// Sample data for the Part 1 front end. Every value is made up; places are real Lahore roads.

let seed = 7;
function rnd(): number {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
}
export function hex(n: number): string {
  let s = '';
  for (let i = 0; i < n; i++) s += Math.floor(rnd() * 16).toString(16);
  return s;
}
export function token(): string {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  let s = '';
  for (let i = 0; i < 6; i++) s += a[Math.floor(rnd() * a.length)];
  return s;
}

const MIN = 60_000;
const H = 60 * MIN;

export const USERS: User[] = [
  { id: 'u1', username: 'admin', name: 'Zara Malik', role: 'admin', phone: '0300 1112233', unit: 'AegisEye team', active: true, failedSignIns: 0 },
  { id: 'u2', username: 'sana.operator', name: 'Sana Iqbal', role: 'operator', phone: '0301 4455667', unit: 'Traffic control room, Lahore', active: true, failedSignIns: 0 },
  { id: 'u3', username: 'usman.1122', name: 'Usman Tariq', role: 'dispatcher', phone: '0302 7788990', unit: 'Rescue 1122 Lahore control', active: true, failedSignIns: 0 },
  { id: 'u4', username: 'bilal.rescue', name: 'Bilal Ahmed', role: 'rescue', phone: '0303 2233445', unit: 'Rescue 1122 Station 4, Johar Town', active: true, failedSignIns: 0 },
  { id: 'u5', username: 'kamran.police', name: 'Insp. Kamran Ali', role: 'police', phone: '0304 5566778', unit: 'PS Model Town', active: true, failedSignIns: 0 },
  { id: 'u6', username: 'hira.operator', name: 'Hira Javed', role: 'operator', phone: '0305 9988776', unit: 'Traffic control room, Lahore', active: false, failedSignIns: 0 },
  { id: 'u7', username: 'nadia.police', name: 'SI Nadia Rauf', role: 'police', phone: '0306 1239876', unit: 'PS Gulberg', active: true, failedSignIns: 5 },
];

export const DEMO_PASSWORD = 'demo1234';

function cameras(now: number): Camera[] {
  const hl = (n: string) => [{ number: '1122', label: 'Rescue 1122 Lahore', lang: 'both' as const }, { number: n, label: 'Duty officer', lang: 'en' as const }];
  return [
    { id: 'CAM-01', name: 'Canal Road, Thokar', streamUrl: 'rtsp://192.168.1.21:8080/h264_ulaw.sdp', address: 'Canal Road, near Thokar Niaz Baig, Lahore', lat: 31.4697, lng: 74.2728, landmark: 'Thokar Niaz Baig flyover', helplines: hl('0321 4000001'), enabled: true, health: 'live', fps: 25, checkRate: 2.0, healthSince: new Date(now - 26 * H).toISOString(), scene: 0 },
    { id: 'CAM-02', name: 'Ferozepur Road, Kalma Chowk', streamUrl: 'http://192.168.1.22:8080/video', address: 'Ferozepur Road, Kalma Chowk, Lahore', lat: 31.5048, lng: 74.3317, landmark: 'Kalma Chowk underpass', helplines: hl('0321 4000002'), enabled: true, health: 'live', fps: 30, checkRate: 2.0, healthSince: new Date(now - 26 * H).toISOString(), scene: 1 },
    { id: 'CAM-03', name: 'Mall Road, Regal Chowk', streamUrl: 'http://192.168.1.23:8080/video', address: 'Mall Road, Regal Chowk, Lahore', lat: 31.5656, lng: 74.3141, landmark: 'Regal Chowk', helplines: [{ number: '1122', label: 'Rescue 1122 Lahore', lang: 'both' }], enabled: true, health: 'frozen', fps: 24, checkRate: 0, healthSince: new Date(now - 4 * MIN).toISOString(), scene: 2 },
    { id: 'CAM-04', name: 'Jail Road, Shadman', streamUrl: 'rtsp://192.168.1.24:554/stream1', address: 'Jail Road, Shadman, Lahore', lat: 31.54, lng: 74.33, landmark: 'Shadman Chowk', helplines: [], enabled: true, health: 'offline', fps: 0, checkRate: 0, healthSince: new Date(now - 47 * MIN).toISOString(), scene: 3 },
    { id: 'CAM-05', name: 'Ring Road, Niazi Chowk', streamUrl: '0', address: 'Ring Road, Niazi Chowk, Lahore', lat: 31.6034, lng: 74.3046, landmark: 'Niazi Chowk interchange', helplines: [], enabled: false, health: 'disabled', fps: 0, checkRate: 0, healthSince: new Date(now - 6 * 24 * H).toISOString(), scene: 1 },
  ];
}

export function defaultSettings(now: number): Settings {
  return {
    helplines: [
      { number: '1122', label: 'Rescue 1122 Lahore', lang: 'both' },
      { number: '0321 4000000', label: 'Traffic control room', lang: 'en' },
    ],
    emailBackup: true,
    emails: ['control.room@aegiseye.local'],
    autoSend: 0.8,
    review: 0.5,
    reviewTimeout: 60,
    cooldown: 30,
    clipBefore: 10,
    clipAfter: 5,
    checkRate: 2,
    maxCameras: 4,
    twoOfThree: true,
    vehicleConf: 0.3,
    mediumFrom: 0.35,
    highFrom: 0.6,
    linkHours: 24,
    downloadDays: 7,
    gateway: { name: 'Twilio SMS', state: 'Connected', balance: 'USD 14.20', lastCheck: new Date(now - 3 * MIN).toISOString() },
  };
}

export function pktParts(t: number): { ymd: string } {
  const d = new Date(t + 5 * H);
  return { ymd: d.toISOString().slice(0, 10).replace(/-/g, '') };
}

interface Spec {
  ago: number;
  cam: number;
  conf: number;
  status: Status;
  vehicles: VehicleHit[];
  motion: [number, number, number | null];
  reviewer?: string;
  falseReason?: string;
  failedSms?: boolean;
}

const VRU = ['motorcycle', 'rickshaw', 'CNG'];

export function buildIncident(id: string, t: number, cam: Camera, s: Omit<Spec, 'ago' | 'cam'>, settings: Settings, timeoutAuto = false): Incident {
  const at = (sec: number) => new Date(t + sec * 1000).toISOString();
  const nVeh = s.vehicles.reduce((a, v) => a + v.count, 0);
  const b: Breakdown = {
    spike: s.motion[0],
    magnitude: s.motion[1],
    confidence: s.conf,
    count: Math.min(nVeh, 4) / 4,
    vru: s.vehicles.some((v) => VRU.includes(v.cls)) ? 1 : 0,
    stillness: s.motion[2],
  };
  const helplines = cam.helplines.length ? cam.helplines : settings.helplines;
  const timeline: Incident['timeline'] = [{ time: at(0), label: 'Detected', by: 'system', note: `Model A ${Math.round(s.conf * 100)}%, 2 of 3 checks positive` }];
  const alerts: AlertEntry[] = [];
  const pending = s.status === 'Pending review';
  const auto = s.conf >= settings.autoSend;
  let sendAt = 1;
  if (auto) timeline.push({ time: at(1), label: 'Confirmed', by: 'system', note: 'Auto-send: confidence at or above 0.80' });
  else {
    timeline.push({ time: at(1), label: 'Pending review', by: 'system', note: 'Confidence 0.50 to 0.80' });
    if (!pending) {
      if (s.falseReason && !timeoutAuto) {
        timeline.push({ time: at(24), label: 'False alarm', by: s.reviewer ?? 'Sana Iqbal', note: s.falseReason });
      } else if (timeoutAuto) {
        sendAt = settings.reviewTimeout + 1;
        timeline.push({ time: at(sendAt), label: 'Confirmed', by: 'system', note: 'Auto-sent after timeout (no review in 60 s)' });
      } else {
        sendAt = 19;
        timeline.push({ time: at(sendAt), label: 'Confirmed', by: s.reviewer ?? 'Sana Iqbal', note: 'Confirmed from the review queue' });
      }
    }
  }
  const sent = !pending && !(s.falseReason && !auto && !timeoutAuto);
  if (sent) {
    for (const h of helplines) {
      const langs = h.lang === 'both' ? (['en', 'ur'] as const) : [h.lang];
      for (const l of langs) {
        const fail = s.failedSms && h.number !== '1122';
        alerts.push({ id: hex(8), channel: 'SMS', to: h.number, toLabel: h.label, lang: l, kind: 'Alert', time: at(sendAt + 2), status: fail ? 'Failed' : 'Delivered', attempts: fail ? 4 : 1, response: fail ? 'Gateway 30003: unreachable handset (after 3 retries)' : `Delivered ${l === 'ur' ? '(4 parts, Unicode)' : '(1 part)'}` });
      }
    }
    if (settings.emailBackup) alerts.push({ id: hex(8), channel: 'Email', to: settings.emails[0], toLabel: 'Email backup', lang: '-', kind: 'Alert', time: at(sendAt + 21), status: 'Sent', attempts: 1, response: '250 OK, PDF report and clip link attached' });
  }
  if (s.motion[2] !== null) timeline.push({ time: at(6), label: 'Clip saved', by: 'system', note: `${settings.clipBefore} s before + ${settings.clipAfter} s after, SHA-256 stored; severity updated with post-crash stillness` });
  if (s.status === 'Dispatched' || s.status === 'Resolved') timeline.push({ time: at(sendAt + 140), label: 'Dispatched', by: 'Usman Tariq', note: 'Ambulance 4 and a motorbike responder sent from Station 4' });
  if (s.status === 'Resolved') timeline.push({ time: at(sendAt + 1500), label: 'Resolved', by: 'Bilal Ahmed', note: 'First aid given; two people taken to Jinnah Hospital' });
  if (s.status === 'False alarm' && auto) {
    timeline.push({ time: at(90), label: 'False alarm', by: s.reviewer ?? 'Sana Iqbal', note: s.falseReason });
    for (const h of helplines) alerts.push({ id: hex(8), channel: 'SMS', to: h.number, toLabel: h.label, lang: h.lang, kind: 'Cancellation', time: at(92), status: 'Delivered', attempts: 1, response: 'Delivered' });
  }
  timeline.sort((a, c) => a.time.localeCompare(c.time));
  const ymd = pktParts(t).ymd;
  return {
    id,
    time: at(0),
    cameraId: cam.id,
    camera: { name: cam.name, address: cam.address, lat: cam.lat, lng: cam.lng, landmark: cam.landmark },
    confidence: s.conf,
    status: s.status,
    breakdown: b,
    vehicles: s.vehicles,
    clip: { file: `${id}_${cam.id}_${ymd}.mp4`, sha256: hex(64), sizeMb: Math.round((4 + rnd() * 5) * 10) / 10, before: settings.clipBefore, after: settings.clipAfter, ready: s.motion[2] !== null },
    reportVersion: s.status === 'Resolved' ? 3 : s.status === 'Dispatched' ? 2 : 1,
    timeline,
    alerts,
    notes: s.status === 'Dispatched' || s.status === 'Resolved' ? [{ time: at(sendAt + 150), by: 'Usman Tariq', text: 'Team 4 sent. ETA 7 minutes.' }] : [],
    reviewDeadline: pending ? new Date(t + settings.reviewTimeout * 1000).toISOString() : undefined,
    falseReason: s.falseReason,
    linkToken: token(),
  };
}

export interface Db {
  users: User[];
  cameras: Camera[];
  incidents: Incident[];
  requests: ClipRequest[];
  log: LogEntry[];
  settings: Settings;
  seq: number;
}

export function makeSeed(): Db {
  seed = 7;
  const now = Date.now();
  const cams = cameras(now);
  const settings = defaultSettings(now);
  const v = (cls: string, count: number, conf: number): VehicleHit => ({ cls, count, conf });
  const specs: Spec[] = [
    { ago: 41 * 1000, cam: 1, conf: 0.67, status: 'Pending review', vehicles: [v('motorcycle', 1, 0.84), v('car', 1, 0.77)], motion: [0.62, 0.48, null] },
    { ago: 17 * 1000, cam: 0, conf: 0.58, status: 'Pending review', vehicles: [v('rickshaw', 1, 0.71)], motion: [0.2, 0.15, null] },
    { ago: 38 * MIN, cam: 0, conf: 0.91, status: 'Dispatched', vehicles: [v('car', 2, 0.92), v('motorcycle', 1, 0.88)], motion: [0.86, 0.71, 0.9] },
    { ago: 2.6 * H, cam: 1, conf: 0.74, status: 'False alarm', vehicles: [v('bus', 1, 0.9)], motion: [0.22, 0.18, 0.1], falseReason: 'Bus stopping at the stop; no collision' },
    { ago: 5.2 * H, cam: 1, conf: 0.85, status: 'Resolved', vehicles: [v('CNG', 1, 0.81), v('car', 1, 0.86)], motion: [0.45, 0.3, 0.4] },
    { ago: 9.5 * H, cam: 0, conf: 0.69, status: 'Resolved', vehicles: [v('motorcycle', 2, 0.79)], motion: [0.3, 0.2, 0.3], failedSms: true },
    { ago: 20 * H, cam: 2, conf: 0.88, status: 'Resolved', vehicles: [v('truck', 1, 0.93), v('car', 1, 0.89)], motion: [0.79, 0.66, 0.85] },
    { ago: 31 * H, cam: 3, conf: 0.63, status: 'Resolved', vehicles: [v('car', 1, 0.74)], motion: [0.15, 0.1, 0.1] },
    { ago: 2.2 * 24 * H, cam: 1, conf: 0.93, status: 'Resolved', vehicles: [v('bus', 1, 0.91), v('rickshaw', 1, 0.83), v('motorcycle', 1, 0.8)], motion: [0.92, 0.8, 0.95] },
    { ago: 3.1 * 24 * H, cam: 0, conf: 0.55, status: 'False alarm', vehicles: [], motion: [0.15, 0.12, 0.05], falseReason: 'Shadow of the flyover moving across lanes' },
    { ago: 4.4 * 24 * H, cam: 2, conf: 0.82, status: 'Resolved', vehicles: [v('van', 1, 0.88), v('motorcycle', 1, 0.82)], motion: [0.4, 0.3, 0.4] },
    { ago: 5.6 * 24 * H, cam: 3, conf: 0.77, status: 'Resolved', vehicles: [v('car', 2, 0.9)], motion: [0.2, 0.15, 0.2] },
    { ago: 9 * 24 * H, cam: 1, conf: 0.9, status: 'Resolved', vehicles: [v('truck', 1, 0.94), v('CNG', 1, 0.78)], motion: [0.81, 0.69, 0.88] },
    { ago: 16 * 24 * H, cam: 0, conf: 0.71, status: 'Resolved', vehicles: [v('motorcycle', 1, 0.86)], motion: [0.3, 0.2, 0.25] },
  ];
  const timeoutAuto = new Set([5]);
  // Ids count up per day, oldest first.
  const ordered = specs.map((s, i) => ({ s, i, t: now - s.ago })).sort((a, b) => a.t - b.t);
  const perDay = new Map<string, number>();
  const incidents: Incident[] = [];
  for (const { s, i, t } of ordered) {
    const ymd = pktParts(t).ymd;
    const n = (perDay.get(ymd) ?? 0) + 1;
    perDay.set(ymd, n);
    const id = `AE-${ymd}-${String(n).padStart(4, '0')}`;
    incidents.push(buildIncident(id, t, cams[s.cam], s, settings, timeoutAuto.has(i)));
  }
  incidents.reverse();
  const byIdx = (k: number) => incidents.find((x) => x.time === new Date(now - specs[k].ago).toISOString())!;

  const requests: ClipRequest[] = [
    { id: 'RQ-0012', incidentId: byIdx(2).id, officerId: 'u5', fir: '', station: 'PS Model Town', reason: 'Two-vehicle collision on Canal Road; need the clip to identify which car crossed lanes before an FIR is filed.', status: 'Pending', created: new Date(now - 12 * MIN).toISOString() },
    { id: 'RQ-0011', incidentId: byIdx(6).id, officerId: 'u5', fir: 'FIR 1873/26', station: 'PS Model Town', reason: 'Truck hit a car at Regal Chowk; the truck driver left the scene.', status: 'Approved', created: new Date(now - 18 * H).toISOString(), decidedBy: 'Sana Iqbal', decidedAt: new Date(now - 17.6 * H).toISOString(), expires: new Date(now - 17.6 * H + 7 * 24 * H).toISOString() },
    { id: 'RQ-0010', incidentId: byIdx(4).id, officerId: 'u7', fir: 'FIR 1866/26', station: 'PS Gulberg', reason: 'Insurance claim by the car owner.', status: 'Rejected', created: new Date(now - 4.8 * H).toISOString(), decidedBy: 'Zara Malik', decidedAt: new Date(now - 4.5 * H).toISOString(), decisionNote: 'Insurance claims are not a police purpose; ask the owner to apply through the court.' },
    { id: 'RQ-0009', incidentId: byIdx(8).id, officerId: 'u5', fir: 'FIR 1841/26', station: 'PS Model Town', reason: 'Bus, rickshaw and motorcycle collision; two injured.', status: 'Approved', created: new Date(now - 2 * 24 * H).toISOString(), decidedBy: 'Sana Iqbal', decidedAt: new Date(now - 1.98 * 24 * H).toISOString(), expires: new Date(now - 1.98 * 24 * H + 7 * 24 * H).toISOString() },
  ];

  const L = (ago: number, userId: string, action: string, target: string, result: LogEntry['result'] = 'OK', ip = '192.168.1.10'): LogEntry => ({ id: hex(10), time: new Date(now - ago).toISOString(), userId, action, target, result, ip });
  const log: LogEntry[] = [
    L(40 * 1000, 'system', 'Incident detected', `${byIdx(0).id} (pending review)`),
    L(4 * MIN, 'system', 'Camera health', 'CAM-03 Frozen (no change for 30 s)'),
    L(9 * MIN, 'u2', 'Viewed clip', byIdx(2).id),
    L(12 * MIN, 'u5', 'Requested clip', `RQ-0012 for ${byIdx(2).id}`, 'OK', '192.168.1.41'),
    L(33 * MIN, 'u3', 'Status changed', `${byIdx(2).id} Confirmed to Dispatched`, 'OK', '192.168.1.32'),
    L(38 * MIN, 'system', 'Alerts sent', `${byIdx(2).id}: 4 SMS, 1 email`),
    L(47 * MIN, 'system', 'Camera health', 'CAM-04 Offline (no frame for 5 s), retrying every 10 s'),
    L(1.2 * H, 'u1', 'Setting changed', 'Review timeout 45 s to 60 s'),
    L(1.3 * H, 'u7', 'Sign-in failed', 'nadia.police (5th attempt, locked 15 min)', 'Denied', '192.168.1.44'),
    L(2.5 * H, 'u2', 'Marked false alarm', `${byIdx(3).id}: bus stopping`),
    L(4.5 * H, 'u1', 'Rejected clip request', 'RQ-0010'),
    L(5 * H, 'u4', 'Status changed', `${byIdx(4).id} Dispatched to Resolved`, 'OK', '10.0.0.7'),
    L(8 * H, 'u1', 'Camera edited', 'CAM-02 helpline numbers'),
    L(17.6 * H, 'u2', 'Approved clip request', 'RQ-0011'),
    L(17.2 * H, 'u5', 'Downloaded clip', `${byIdx(6).id} (.mp4 + .sha256)`, 'OK', '192.168.1.41'),
    L(26 * H, 'u2', 'Signed in', 'sana.operator'),
    L(30 * H, 'u1', 'User created', 'hira.operator (Operator)'),
    L(31 * H, 'u1', 'User disabled', 'hira.operator'),
    L(6 * 24 * H, 'u1', 'Camera disabled', 'CAM-05 Ring Road, Niazi Chowk'),
  ].sort((a, b) => b.time.localeCompare(a.time));

  for (const u of USERS) u.lastSignIn = new Date(now - (u.active ? (u.id === 'u2' ? 26 * H : 3 * H + Number(u.id.slice(1)) * H) : 9 * 24 * H)).toISOString();
  const users = USERS.map((u) => (u.id === 'u7' ? { ...u, lockedUntil: new Date(now + 9 * MIN).toISOString() } : { ...u }));

  return { users, cameras: cams, incidents, requests, log, settings, seq: 12 };
}
