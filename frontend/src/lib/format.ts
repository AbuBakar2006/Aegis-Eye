import type { Breakdown, Role, Severity, Status } from '../types';

// NFR-USE-05: Pakistan Standard Time, format "12 Dec 2026, 09:41:05".
const TZ = 'Asia/Karachi';
const dateFmt = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric' });
const timeFmt = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
const shortTime = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false });

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${dateFmt.format(d)}, ${timeFmt.format(d)}`;
}
export function formatDate(iso: string): string {
  return dateFmt.format(new Date(iso));
}
export function formatTime(iso: string, seconds = true): string {
  return (seconds ? timeFmt : shortTime).format(new Date(iso));
}

export function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.round(diff / 60_000);
  if (diff < 0) return 'in ' + Math.max(1, Math.round(-diff / 60_000)) + ' min';
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} h ago`;
  return `${Math.round(h / 24)} d ago`;
}

export function percent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export const ROLE_LABEL: Record<Role, string> = {
  admin: 'Administrator',
  operator: 'Control-room operator',
  dispatcher: 'Helpline dispatcher',
  rescue: 'Rescue officer',
  police: 'Police officer',
};
export const ROLE_SHORT: Record<Role, string> = { admin: 'Admin', operator: 'Operator', dispatcher: 'Dispatcher', rescue: 'Rescue', police: 'Police' };

// SRS Appendix C weights.
export const WEIGHTS: Record<keyof Breakdown, number> = { spike: 0.3, magnitude: 0.15, confidence: 0.2, count: 0.1, vru: 0.1, stillness: 0.15 };
export const FACTORS: Array<{ key: keyof Breakdown; label: string; hint: string }> = [
  { key: 'spike', label: 'Motion spike', hint: 'Peak flow in the 2 s before detection vs the 8 s before that' },
  { key: 'magnitude', label: 'Motion magnitude', hint: 'Mean flow in the accident box' },
  { key: 'confidence', label: 'Accident confidence', hint: 'Model A confidence' },
  { key: 'count', label: 'Vehicle count', hint: 'min(vehicles, 4) / 4' },
  { key: 'vru', label: 'Vulnerable road user', hint: 'Motorcycle, rickshaw or CNG involved' },
  { key: 'stillness', label: 'Post-crash stillness', hint: 'Share of the 5 s after with vehicles stopped' },
];

/** S per Appendix C. Before the post-crash part exists, the other five factors are divided by 0.85. */
export function score(b: Breakdown): number {
  let s = 0;
  for (const f of FACTORS) {
    const v = b[f.key];
    if (v !== null) s += v * WEIGHTS[f.key];
  }
  if (b.stillness === null) s = s / 0.85;
  return Math.round(s * 100) / 100;
}

export function label(s: number, mediumFrom = 0.35, highFrom = 0.6): Severity {
  return s >= highFrom ? 'High' : s >= mediumFrom ? 'Medium' : 'Low';
}

export const STATUS_ORDER: Status[] = ['Pending review', 'Confirmed', 'Dispatched', 'Resolved', 'False alarm'];
export const statusClass = (s: Status) => 'st-' + s.toLowerCase().replace(/ /g, '-');

export function mapsUrl(lat: number, lng: number): string {
  return `https://maps.google.com/?q=${lat.toFixed(4)},${lng.toFixed(4)}`;
}
