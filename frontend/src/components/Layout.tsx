import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../data/Store';
import { useTheme } from '../hooks/Theme';
import { sevOf } from '../lib/derive';
import { cx, formatTime, ROLE_LABEL, ROLE_SHORT } from '../lib/format';
import { can, NAV } from '../lib/perm';
import type { Alarm } from '../types';
import { Icon, Mark } from './Icon';
import { Countdown, SevTag } from './ui';

function Clock() {
  const { now } = useStore();
  return <span className="clock mono" title="Pakistan Standard Time">{formatTime(new Date(now).toISOString())} PKT</span>;
}

function ThemeButton() {
  const { theme, toggle } = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button type="button" className="icon-btn" onClick={toggle} aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}>
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
    </button>
  );
}

/** Two-tone alarm while an accident alarm is unacknowledged (FR-MON-06). Browsers allow sound only after the first click. */
function useAlarmSound(on: boolean) {
  const ctx = useRef<AudioContext | null>(null);
  useEffect(() => {
    if (!on) return;
    const beep = () => {
      try {
        ctx.current ??= new AudioContext();
        const c = ctx.current;
        [0, 0.25].forEach((dt, k) => {
          const o = c.createOscillator();
          const g = c.createGain();
          o.frequency.value = k ? 660 : 880;
          g.gain.setValueAtTime(0.06, c.currentTime + dt);
          g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dt + 0.22);
          o.connect(g).connect(c.destination);
          o.start(c.currentTime + dt);
          o.stop(c.currentTime + dt + 0.23);
        });
      } catch {
        /* no audio device */
      }
    };
    beep();
    const id = window.setInterval(beep, 2000);
    return () => window.clearInterval(id);
  }, [on]);
}

function AlarmBanner({ alarm }: { alarm: Alarm }) {
  const { db, now, ackAlarm, confirm } = useStore();
  const navigate = useNavigate();
  if (alarm.kind === 'health') {
    return (
      <div className="alarm alarm-health" role="alert">
        <div className="alarm-inner">
          <span className="alarm-title"><Icon name="cameras" size={18} /> Camera fault</span>
          <span className="alarm-text">{alarm.text} <span className="muted">No SMS is sent for camera faults.</span></span>
          <span className="alarm-actions">
            <Link to="/cameras" className="btn btn-small">Open cameras</Link>
            <button type="button" className="btn btn-small" onClick={() => ackAlarm(alarm.id)}>Acknowledge</button>
          </span>
        </div>
      </div>
    );
  }
  const inc = db.incidents.find((i) => i.id === alarm.incidentId);
  if (!inc) return null;
  const s = sevOf(inc, db.settings);
  const pending = inc.status === 'Pending review';
  return (
    <div className="alarm alarm-accident" role="alertdialog" aria-label="Accident detected">
      <div className="alarm-inner">
        <span className="alarm-title"><i aria-hidden="true" />Accident detected</span>
        <span className="alarm-text">
          <b className="mono">{inc.id}</b> · {inc.camera.name} · {formatTime(inc.time)} · Model A <span className="mono">{Math.round(inc.confidence * 100)}%</span> <SevTag severity={s.severity} />
          {pending && inc.reviewDeadline ? <> · <span>auto-sends in</span> <Countdown deadline={inc.reviewDeadline} now={now} total={db.settings.reviewTimeout} /></> : <> · <span>{inc.status}, SMS sent</span></>}
        </span>
        <span className="alarm-actions">
          {pending && (
            <>
              <button type="button" className="btn btn-small btn-on-alarm" onClick={() => { confirm(inc.id); }}>
                <Icon name="check" size={16} /> Confirm
              </button>
              <button type="button" className="btn btn-small btn-ghost-alarm" onClick={() => navigate(`/review?reject=${inc.id}`)}>
                <Icon name="x" size={16} /> Reject
              </button>
            </>
          )}
          <button type="button" className="btn btn-small btn-ghost-alarm" onClick={() => { ackAlarm(alarm.id); navigate(`/incidents/${inc.id}`); }}>Open</button>
          <button type="button" className="btn btn-small btn-ghost-alarm" onClick={() => ackAlarm(alarm.id)}>Acknowledge</button>
        </span>
      </div>
    </div>
  );
}

export function Layout() {
  const { me, db, alarms, signOut } = useStore();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);

  const role = me?.role;
  const showAlarms = can(role, 'review');
  const visible = showAlarms ? alarms : [];
  const accidentOn = visible.some((a) => a.kind === 'incident');
  useAlarmSound(accidentOn);

  if (!me) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  if (me.mustChangePassword && loc.pathname !== '/account') return <Navigate to="/account" replace />;

  const nav = NAV.filter((n) => n.roles.includes(me.role));
  const pending = db.incidents.filter((i) => i.status === 'Pending review').length;
  const reqPending = db.requests.filter((r) => r.status === 'Pending').length;
  const badge: Record<string, number> = { '/review': pending, '/requests': me.role === 'police' ? 0 : reqPending };

  return (
    <div className={cx('shell', open && 'shell-open')}>
      <a href="#main" className="skip">Skip to content</a>
      <aside className="side-nav" aria-label="Main">
        <Link to="/" className="brand" aria-label="Aegis Eye overview">
          <Mark />
          <span>Aegis Eye</span>
        </Link>
        <nav className="nav">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => cx('nav-link', isActive && 'active')}>
              <Icon name={n.icon} size={18} />
              <span>{n.label}</span>
              {badge[n.to] ? <span className={cx('nav-badge mono', n.to === '/review' && 'nav-badge-alarm')}>{badge[n.to]}</span> : null}
            </NavLink>
          ))}
        </nav>
        <div className="side-foot">
          <Link to="/account" className="me">
            <span className="me-avatar" aria-hidden="true">{me.name.replace(/^(Insp\.|SI) /, '').split(' ').map((p) => p[0]).slice(0, 2).join('')}</span>
            <span className="me-text">
              <span className="me-name">{me.name}</span>
              <span className="me-role">{ROLE_LABEL[me.role]}</span>
            </span>
          </Link>
          <button type="button" className="icon-btn" onClick={signOut} aria-label="Sign out" title="Sign out"><Icon name="logout" size={18} /></button>
        </div>
      </aside>

      <div className="frame">
        <header className="top">
          <button type="button" className="icon-btn menu-btn" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((v) => !v)}>
            <Icon name={open ? 'close' : 'menu'} />
          </button>
          <Link to="/" className="brand brand-top" aria-label="Aegis Eye overview"><Mark size={22} /><span>Aegis Eye</span></Link>
          <span className="sample-chip mono" title="Part 1 front end: sample data, no backend yet">Sample data</span>
          <div className="top-right">
            <span className="role-chip mono">{ROLE_SHORT[me.role]}</span>
            <Clock />
            {showAlarms && (
              <span className={cx('bell', visible.length > 0 && 'bell-on')} title={`${visible.length} open alarms`}>
                <Icon name="bell" size={18} />
                {visible.length > 0 && <span className="mono">{visible.length}</span>}
              </span>
            )}
            <ThemeButton />
          </div>
        </header>
        {visible.length > 0 && (
          <div className="alarms">
            {visible.slice(0, 2).map((a) => <AlarmBanner key={a.id} alarm={a} />)}
          </div>
        )}
        <main id="main" className="main" tabIndex={-1}>
          <Outlet />
        </main>
        <footer className="foot">
          <span>Aegis Eye · road accident detection for fixed traffic cameras</span>
          <span className="mono">Times in Pakistan Standard Time (UTC+5)</span>
        </footer>
      </div>
    </div>
  );
}
