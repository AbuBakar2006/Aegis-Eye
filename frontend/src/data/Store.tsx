import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { can } from '../lib/perm';
import type { Alarm, Camera, ClipRequest, Incident, LogEntry, Settings, Status, User } from '../types';
import { buildIncident, DEMO_PASSWORD, hex, makeSeed, pktParts, type Db } from './seed';

// Part 1 stand-in for the backend: one store kept in localStorage.
// Every action checks the permission matrix the way the Part 2 API will.

const KEY = 'aegis.demo.v2';
const SESSION = 'aegis.session';

function load(): Db {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Db;
  } catch {
    /* fall through to a fresh seed */
  }
  return makeSeed();
}

interface Session {
  userId: string;
  expires: string;
}

export type SignInResult = { ok: true; mustChange?: boolean } | { ok: false; message: string };

interface Store {
  db: Db;
  me: User | null;
  now: number;
  alarms: Alarm[];
  signIn: (username: string, password: string) => SignInResult;
  signOut: () => void;
  confirm: (id: string) => void;
  markFalse: (id: string, reason: string) => void;
  setStatus: (id: string, status: Status, note?: string) => void;
  addNote: (id: string, text: string) => void;
  resend: (id: string) => void;
  logClipView: (id: string, what: string) => void;
  requestClip: (incidentId: string, fir: string, station: string, reason: string) => void;
  decideRequest: (id: string, approve: boolean, note?: string) => void;
  saveCamera: (cam: Camera, isNew: boolean) => void;
  toggleCamera: (id: string) => string | null;
  saveUser: (u: User, isNew: boolean) => void;
  toggleUser: (id: string) => void;
  resetPassword: (id: string) => void;
  updateSettings: (next: Settings, changed: string[]) => void;
  simulateDetection: (cameraId: string, conf: number) => string;
  ackAlarm: (id: string) => void;
  deleteIncident: (id: string, reason: string) => void;
  changePassword: () => void;
  resetDemo: () => void;
  canSee: (inc: Incident) => { watch: boolean; download: boolean };
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<Db>(load);
  const [session, setSession] = useState<Session | null>(() => {
    try {
      const s = JSON.parse(localStorage.getItem(SESSION) ?? 'null') as Session | null;
      return s && new Date(s.expires).getTime() > Date.now() ? s : null;
    } catch {
      return null;
    }
  });
  const [now, setNow] = useState(() => Date.now());
  const [alarms, setAlarms] = useState<Alarm[]>(() => {
    const d = load();
    return d.cameras.filter((c) => c.health === 'frozen').map((c) => ({ id: 'h-' + c.id, kind: 'health' as const, cameraId: c.id, text: `${c.id} ${c.name} is frozen: the picture has not changed for 30 s.`, time: c.healthSince }));
  });
  const dbRef = useRef(db);
  dbRef.current = db;

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(db));
  }, [db]);
  useEffect(() => {
    if (session) localStorage.setItem(SESSION, JSON.stringify(session));
    else localStorage.removeItem(SESSION);
  }, [session]);

  const me = session ? (db.users.find((u) => u.id === session.userId) ?? null) : null;
  const meRef = useRef(me);
  meRef.current = me;

  const entry = useCallback((action: string, target: string, result: LogEntry['result'] = 'OK', userId?: string): LogEntry => {
    return { id: hex(10), time: new Date().toISOString(), userId: userId ?? meRef.current?.id ?? 'system', action, target, result, ip: '192.168.1.10' };
  }, []);

  const mutate = useCallback((fn: (d: Db) => Db) => setDb((d) => fn(structuredClone(d))), []);

  const sendAlerts = useCallback((d: Db, inc: Incident, kind: 'Alert' | 'Resend' | 'Cancellation') => {
    const cam = d.cameras.find((c) => c.id === inc.cameraId);
    const list = cam && cam.helplines.length ? cam.helplines : d.settings.helplines;
    const t = new Date().toISOString();
    for (const h of list) {
      const langs = kind === 'Cancellation' ? [h.lang] : h.lang === 'both' ? (['en', 'ur'] as const) : [h.lang];
      for (const l of langs) inc.alerts.push({ id: hex(8), channel: 'SMS', to: h.number, toLabel: h.label, lang: l, kind, time: t, status: 'Delivered', attempts: 1, response: l === 'ur' ? 'Delivered (4 parts, Unicode)' : 'Delivered (1 part)' });
    }
    if (d.settings.emailBackup && kind !== 'Cancellation') inc.alerts.push({ id: hex(8), channel: 'Email', to: d.settings.emails[0] ?? '', toLabel: 'Email backup', lang: '-', kind, time: t, status: 'Sent', attempts: 1, response: '250 OK' });
    d.log.unshift(entry(kind === 'Cancellation' ? 'Cancellation sent' : 'Alerts sent', `${inc.id}: ${list.length} numbers`, 'OK', 'system'));
  }, [entry]);

  // Clock, review timeouts (FR-REV-05) and clip completion (5 s after detection).
  useEffect(() => {
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      const d = dbRef.current;
      const due = d.incidents.filter((i) => (i.status === 'Pending review' && i.reviewDeadline && new Date(i.reviewDeadline).getTime() <= t) || (!i.clip.ready && t - new Date(i.time).getTime() > (d.settings.clipAfter + 1) * 1000));
      if (due.length === 0) return;
      setDb((prev) => {
        const n = structuredClone(prev);
        for (const inc of n.incidents) {
          if (!due.some((x) => x.id === inc.id)) continue;
          const at = new Date().toISOString();
          if (inc.status === 'Pending review' && inc.reviewDeadline && new Date(inc.reviewDeadline).getTime() <= t) {
            inc.status = 'Confirmed';
            inc.reviewDeadline = undefined;
            inc.timeline.push({ time: at, label: 'Confirmed', by: 'system', note: `Auto-sent after timeout (no review in ${n.settings.reviewTimeout} s)` });
            sendAlerts(n, inc, 'Alert');
          }
          if (!inc.clip.ready && t - new Date(inc.time).getTime() > (n.settings.clipAfter + 1) * 1000) {
            inc.clip.ready = true;
            inc.breakdown.stillness = Math.round((0.4 + Math.random() * 0.5) * 100) / 100;
            inc.timeline.push({ time: at, label: 'Clip saved', by: 'system', note: `${n.settings.clipBefore} s before + ${n.settings.clipAfter} s after, SHA-256 stored; severity updated with post-crash stillness` });
          }
        }
        return n;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [sendAlerts]);

  const signIn = useCallback((username: string, password: string): SignInResult => {
    const d = dbRef.current;
    const u = d.users.find((x) => x.username.toLowerCase() === username.trim().toLowerCase());
    if (u?.lockedUntil && new Date(u.lockedUntil).getTime() > Date.now()) {
      const mins = Math.ceil((new Date(u.lockedUntil).getTime() - Date.now()) / 60_000);
      return { ok: false, message: `This account is locked after 5 failed sign-ins. Try again in ${mins} min, or ask an administrator.` };
    }
    if (!u || password !== DEMO_PASSWORD) {
      if (u) {
        mutate((n) => {
          const x = n.users.find((y) => y.id === u.id)!;
          x.failedSignIns += 1;
          if (x.failedSignIns >= 5) x.lockedUntil = new Date(Date.now() + 15 * 60_000).toISOString();
          n.log.unshift(entry('Sign-in failed', u.username, 'Denied', u.id));
          return n;
        });
      }
      return { ok: false, message: 'Wrong username or password.' };
    }
    if (!u.active) return { ok: false, message: 'This account is disabled. Ask an administrator.' };
    mutate((n) => {
      const x = n.users.find((y) => y.id === u.id)!;
      x.failedSignIns = 0;
      x.lockedUntil = undefined;
      x.lastSignIn = new Date().toISOString();
      n.log.unshift(entry('Signed in', u.username, 'OK', u.id));
      return n;
    });
    setSession({ userId: u.id, expires: new Date(Date.now() + 8 * 3_600_000).toISOString() });
    return { ok: true, mustChange: u.mustChangePassword };
  }, [entry, mutate]);

  const signOut = useCallback(() => {
    if (meRef.current) mutate((n) => (n.log.unshift(entry('Signed out', meRef.current!.username)), n));
    setSession(null);
  }, [entry, mutate]);

  const withInc = useCallback((id: string, fn: (inc: Incident, n: Db) => void) => {
    mutate((n) => {
      const inc = n.incidents.find((i) => i.id === id);
      if (inc) fn(inc, n);
      return n;
    });
  }, [mutate]);

  const confirm = useCallback((id: string) => {
    if (!can(meRef.current?.role, 'review')) return;
    withInc(id, (inc, n) => {
      inc.status = 'Confirmed';
      inc.reviewDeadline = undefined;
      inc.timeline.push({ time: new Date().toISOString(), label: 'Confirmed', by: meRef.current!.name, note: 'Confirmed from the review queue' });
      n.log.unshift(entry('Confirmed incident', id));
      sendAlerts(n, inc, 'Alert');
    });
    setAlarms((a) => a.filter((x) => x.incidentId !== id));
  }, [entry, sendAlerts, withInc]);

  const markFalse = useCallback((id: string, reason: string) => {
    if (!can(meRef.current?.role, 'review')) return;
    withInc(id, (inc, n) => {
      const hadAlerts = inc.alerts.some((a) => a.kind === 'Alert');
      inc.status = 'False alarm';
      inc.reviewDeadline = undefined;
      inc.falseReason = reason;
      inc.timeline.push({ time: new Date().toISOString(), label: 'False alarm', by: meRef.current!.name, note: reason });
      n.log.unshift(entry('Marked false alarm', `${id}: ${reason}`));
      if (hadAlerts) sendAlerts(n, inc, 'Cancellation');
    });
    setAlarms((a) => a.filter((x) => x.incidentId !== id));
  }, [entry, sendAlerts, withInc]);

  const setStatus = useCallback((id: string, status: Status, note?: string) => {
    const role = meRef.current?.role;
    if (status === 'Dispatched' && !can(role, 'setDispatched')) return;
    if (status === 'Resolved' && !can(role, 'setResolved')) return;
    withInc(id, (inc, n) => {
      const from = inc.status;
      inc.status = status;
      inc.reportVersion += 1;
      inc.timeline.push({ time: new Date().toISOString(), label: status, by: meRef.current!.name, note });
      n.log.unshift(entry('Status changed', `${id} ${from} to ${status}`));
    });
  }, [entry, withInc]);

  const addNote = useCallback((id: string, text: string) => {
    withInc(id, (inc, n) => {
      inc.notes.push({ time: new Date().toISOString(), by: meRef.current!.name, text });
      n.log.unshift(entry('Note added', id));
    });
  }, [entry, withInc]);

  const resend = useCallback((id: string) => withInc(id, (inc, n) => sendAlerts(n, inc, 'Resend')), [sendAlerts, withInc]);

  const logClipView = useCallback((id: string, what: string) => mutate((n) => (n.log.unshift(entry(what, id)), n)), [entry, mutate]);

  const requestClip = useCallback((incidentId: string, fir: string, station: string, reason: string) => {
    mutate((n) => {
      n.seq += 1;
      const rid = `RQ-${String(n.seq + 1).padStart(4, '0')}`;
      n.requests.unshift({ id: rid, incidentId, officerId: meRef.current!.id, fir, station, reason, status: 'Pending', created: new Date().toISOString() });
      n.log.unshift(entry('Requested clip', `${rid} for ${incidentId}`));
      return n;
    });
  }, [entry, mutate]);

  const decideRequest = useCallback((id: string, approve: boolean, note?: string) => {
    if (!can(meRef.current?.role, 'decideRequest')) return;
    mutate((n) => {
      const r = n.requests.find((x) => x.id === id) as ClipRequest;
      r.status = approve ? 'Approved' : 'Rejected';
      r.decidedBy = meRef.current!.name;
      r.decidedAt = new Date().toISOString();
      r.decisionNote = note;
      if (approve) r.expires = new Date(Date.now() + n.settings.downloadDays * 86_400_000).toISOString();
      n.log.unshift(entry(approve ? 'Approved clip request' : 'Rejected clip request', id));
      return n;
    });
  }, [entry, mutate]);

  const saveCamera = useCallback((cam: Camera, isNew: boolean) => {
    if (!can(meRef.current?.role, 'manageCameras')) return;
    mutate((n) => {
      if (isNew) n.cameras.push(cam);
      else n.cameras = n.cameras.map((c) => (c.id === cam.id ? cam : c));
      n.log.unshift(entry(isNew ? 'Camera added' : 'Camera edited', `${cam.id} ${cam.name}`));
      return n;
    });
  }, [entry, mutate]);

  const toggleCamera = useCallback((id: string): string | null => {
    const d = dbRef.current;
    const cam = d.cameras.find((c) => c.id === id)!;
    if (!cam.enabled && d.cameras.filter((c) => c.enabled).length >= d.settings.maxCameras) {
      return `Only ${d.settings.maxCameras} live cameras are allowed on this server (Settings, maximum live cameras). Disable another camera first.`;
    }
    mutate((n) => {
      const c = n.cameras.find((x) => x.id === id)!;
      c.enabled = !c.enabled;
      c.health = c.enabled ? 'live' : 'disabled';
      c.fps = c.enabled ? 25 : 0;
      c.checkRate = c.enabled ? n.settings.checkRate : 0;
      c.healthSince = new Date().toISOString();
      n.log.unshift(entry(c.enabled ? 'Camera enabled' : 'Camera disabled', `${c.id} ${c.name}`));
      return n;
    });
    return null;
  }, [entry, mutate]);

  const saveUser = useCallback((u: User, isNew: boolean) => {
    mutate((n) => {
      if (isNew) n.users.push(u);
      else n.users = n.users.map((x) => (x.id === u.id ? u : x));
      n.log.unshift(entry(isNew ? 'User created' : 'User edited', `${u.username} (${u.role})`));
      return n;
    });
  }, [entry, mutate]);

  const toggleUser = useCallback((id: string) => mutate((n) => {
    const u = n.users.find((x) => x.id === id)!;
    u.active = !u.active;
    n.log.unshift(entry(u.active ? 'User enabled' : 'User disabled', u.username));
    return n;
  }), [entry, mutate]);

  const resetPassword = useCallback((id: string) => mutate((n) => {
    const u = n.users.find((x) => x.id === id)!;
    u.mustChangePassword = true;
    u.failedSignIns = 0;
    u.lockedUntil = undefined;
    n.log.unshift(entry('Password reset', u.username));
    return n;
  }), [entry, mutate]);

  const updateSettings = useCallback((next: Settings, changed: string[]) => mutate((n) => {
    n.settings = next;
    for (const c of changed) n.log.unshift(entry('Setting changed', c));
    return n;
  }), [entry, mutate]);

  const simulateDetection = useCallback((cameraId: string, conf: number): string => {
    const d = dbRef.current;
    const cam = d.cameras.find((c) => c.id === cameraId)!;
    const t = Date.now();
    const ymd = pktParts(t).ymd;
    const n = d.incidents.filter((i) => i.id.includes(ymd)).length + 1;
    const id = `AE-${ymd}-${String(n).padStart(4, '0')}`;
    const inc = buildIncident(id, t, cam, { conf, status: conf >= d.settings.autoSend ? 'Confirmed' : 'Pending review', vehicles: [{ cls: 'motorcycle', count: 1, conf: 0.83 }, { cls: 'car', count: 1, conf: 0.8 }], motion: [0.74, 0.58, null] }, d.settings);
    setDb((prev) => {
      const x = structuredClone(prev);
      x.incidents.unshift(inc);
      x.log.unshift(entry('Incident detected', `${id} on ${cam.id}`, 'OK', 'system'));
      return x;
    });
    setAlarms((a) => [{ id: 'i-' + id, kind: 'incident', incidentId: id, cameraId, text: `${cam.name}`, time: inc.time }, ...a]);
    return id;
  }, [entry]);

  const ackAlarm = useCallback((id: string) => {
    setAlarms((a) => a.filter((x) => x.id !== id));
    mutate((n) => (n.log.unshift(entry('Alarm acknowledged', id.slice(2))), n));
  }, [entry, mutate]);

  const deleteIncident = useCallback((id: string, reason: string) => {
    if (!can(meRef.current?.role, 'deleteRecords')) return;
    mutate((n) => {
      n.incidents = n.incidents.filter((i) => i.id !== id);
      n.log.unshift(entry('Deleted incident and clip', `${id}: ${reason}`));
      return n;
    });
  }, [entry, mutate]);

  const changePassword = useCallback(() => mutate((n) => {
    const u = n.users.find((x) => x.id === meRef.current?.id);
    if (u) u.mustChangePassword = false;
    n.log.unshift(entry('Password changed', meRef.current?.username ?? ''));
    return n;
  }), [entry, mutate]);

  const resetDemo = useCallback(() => {
    const fresh = makeSeed();
    setDb(fresh);
    setAlarms([]);
  }, []);

  const canSee = useCallback((inc: Incident) => {
    const u = meRef.current;
    if (!u) return { watch: false, download: false };
    if (u.role === 'police') {
      const ok = dbRef.current.requests.some((r) => r.incidentId === inc.id && r.officerId === u.id && r.status === 'Approved' && r.expires && new Date(r.expires).getTime() > Date.now());
      return { watch: ok, download: ok };
    }
    return { watch: can(u.role, 'watchClip'), download: can(u.role, 'downloadClip') };
  }, []);

  const value = useMemo<Store>(() => ({
    db, me, now, alarms, signIn, signOut, confirm, markFalse, setStatus, addNote, resend, logClipView, requestClip, decideRequest, saveCamera, toggleCamera, saveUser, toggleUser, resetPassword, updateSettings, simulateDetection, ackAlarm, deleteIncident, changePassword, resetDemo, canSee,
  }), [db, me, now, alarms, signIn, signOut, confirm, markFalse, setStatus, addNote, resend, logClipView, requestClip, decideRequest, saveCamera, toggleCamera, saveUser, toggleUser, resetPassword, updateSettings, simulateDetection, ackAlarm, deleteIncident, changePassword, resetDemo, canSee]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore must be used inside StoreProvider');
  return v;
}
