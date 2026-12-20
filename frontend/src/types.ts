// Data shapes for the Aegis Eye web app, following SRS v1.0.
// Part 1 runs on sample data kept in the browser; Part 2 swaps the store for the REST API.

export type Role = 'admin' | 'operator' | 'dispatcher' | 'rescue' | 'police';
export type Severity = 'High' | 'Medium' | 'Low';
export type Status = 'Pending review' | 'Confirmed' | 'Dispatched' | 'Resolved' | 'False alarm';
export type Lang = 'en' | 'ur' | 'both';
export type Health = 'live' | 'offline' | 'frozen' | 'disabled';

export interface User {
  id: string;
  username: string;
  name: string;
  role: Role;
  phone: string;
  /** Police station or rescue station, shown on requests. */
  unit: string;
  active: boolean;
  lastSignIn?: string;
  failedSignIns: number;
  lockedUntil?: string;
  mustChangePassword?: boolean;
}

export interface Helpline {
  number: string;
  label: string;
  lang: Lang;
}

export interface Camera {
  id: string;
  name: string;
  streamUrl: string;
  address: string;
  lat: number;
  lng: number;
  landmark: string;
  helplines: Helpline[];
  enabled: boolean;
  health: Health;
  /** Frames per second received from the camera. */
  fps: number;
  /** Model A checks per second actually achieved. */
  checkRate: number;
  healthSince: string;
  scene: number;
}

/** The six factors of SRS Appendix C, each 0 to 1. Stillness is null until the 5 s after the crash are recorded. */
export interface Breakdown {
  spike: number;
  magnitude: number;
  confidence: number;
  count: number;
  vru: number;
  stillness: number | null;
}

export interface VehicleHit {
  cls: string;
  count: number;
  conf: number;
}

export interface TimelineEntry {
  time: string;
  label: string;
  by: string;
  note?: string;
}

export interface AlertEntry {
  id: string;
  channel: 'SMS' | 'Email';
  to: string;
  toLabel: string;
  lang: Lang | '-';
  kind: 'Alert' | 'Cancellation' | 'Resend';
  time: string;
  status: 'Delivered' | 'Sent' | 'Retrying' | 'Failed' | 'Queued';
  attempts: number;
  response: string;
}

export interface Incident {
  id: string;
  time: string;
  cameraId: string;
  /** Camera details as they were when the incident happened (FR-CAM-06). */
  camera: { name: string; address: string; lat: number; lng: number; landmark: string };
  confidence: number;
  status: Status;
  breakdown: Breakdown;
  vehicles: VehicleHit[];
  clip: { file: string; sha256: string; sizeMb: number; before: number; after: number; ready: boolean };
  reportVersion: number;
  timeline: TimelineEntry[];
  alerts: AlertEntry[];
  notes: { time: string; by: string; text: string }[];
  /** Pending review only: when it auto-sends (FR-REV-05). */
  reviewDeadline?: string;
  falseReason?: string;
  linkToken: string;
}

export interface ClipRequest {
  id: string;
  incidentId: string;
  officerId: string;
  fir: string;
  station: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  created: string;
  decidedBy?: string;
  decidedAt?: string;
  decisionNote?: string;
  expires?: string;
}

export interface LogEntry {
  id: string;
  time: string;
  userId: string;
  action: string;
  target: string;
  result: 'OK' | 'Denied' | 'Failed';
  ip: string;
}

export interface Settings {
  helplines: Helpline[];
  emailBackup: boolean;
  emails: string[];
  autoSend: number;
  review: number;
  reviewTimeout: number;
  cooldown: number;
  clipBefore: number;
  clipAfter: number;
  checkRate: number;
  maxCameras: number;
  twoOfThree: boolean;
  vehicleConf: number;
  mediumFrom: number;
  highFrom: number;
  linkHours: number;
  downloadDays: number;
  gateway: { name: string; state: 'Connected' | 'Error'; balance: string; lastCheck: string };
}

export interface Alarm {
  id: string;
  kind: 'incident' | 'health';
  incidentId?: string;
  cameraId?: string;
  text: string;
  time: string;
}
