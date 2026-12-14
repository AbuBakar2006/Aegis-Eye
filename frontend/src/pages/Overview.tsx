import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { IncidentTable } from '../components/IncidentTable';
import { Empty, PageHead, Segmented, SevTag, Stat, StatusTag } from '../components/ui';
import { useStore } from '../data/Store';
import { sevOf } from '../lib/derive';
import { cx, formatDate, formatRelative, STATUS_ORDER, statusClass } from '../lib/format';
import { can } from '../lib/perm';
import type { Severity } from '../types';

const DAY = 86_400_000;

export function Overview() {
  const { db, me, now } = useStore();
  const role = me!.role;
  const [span, setSpan] = useState<'7' | '30'>('7');
  const inc = db.incidents;
  const day = inc.filter((i) => now - new Date(i.time).getTime() < DAY && i.status !== 'False alarm');
  const sev = (s: Severity) => inc.filter((i) => sevOf(i, db.settings).severity === s && i.status !== 'False alarm').length;
  const highDay = day.filter((i) => sevOf(i, db.settings).severity === 'High').length;
  const online = db.cameras.filter((c) => c.health === 'live').length;
  const faulty = db.cameras.filter((c) => c.health === 'offline' || c.health === 'frozen').length;
  const pending = inc.filter((i) => i.status === 'Pending review').length;
  const reqPending = db.requests.filter((r) => r.status === 'Pending').length;
  const staff = can(role, 'review');

  const focus =
    role === 'dispatcher' ? { title: 'Confirmed, waiting for dispatch', rows: inc.filter((i) => i.status === 'Confirmed') }
    : role === 'rescue' ? { title: 'Dispatched, waiting to be resolved', rows: inc.filter((i) => i.status === 'Dispatched') }
    : null;
  const myReqs = role === 'police' ? db.requests.filter((r) => r.officerId === me!.id) : [];

  const days = Number(span);
  const enabled = db.cameras.filter((c) => c.enabled || inc.some((i) => i.cameraId === c.id));
  const trend = enabled.map((c) => {
    const cols = Array.from({ length: days }, (_, k) => inc.filter((i) => i.cameraId === c.id && i.status !== 'False alarm' && Math.floor((now - new Date(i.time).getTime()) / DAY) === days - 1 - k).length);
    return { c, cols, total: cols.reduce((a, b) => a + b, 0) };
  });
  const peak = Math.max(1, ...trend.flatMap((t) => t.cols));

  return (
    <>
      <PageHead
        eyebrow={formatDate(new Date(now).toISOString())}
        title={
          day.length === 0 ? <>No accidents in the last 24 hours.</> : (
            <><em>{day.length}</em> {day.length === 1 ? 'accident' : 'accidents'} in the last 24 hours. <span className="dim">{highDay === 0 ? 'None rated high.' : `${highDay} rated high.`}</span></>
          )
        }
        actions={staff ? (
          <>
            <Link to="/monitor" className="btn"><Icon name="monitor" size={16} /> Open monitor</Link>
            <Link to="/review" className="btn btn-primary">Review queue <span className="mono">{pending}</span></Link>
          </>
        ) : role === 'police' ? <Link to="/requests" className="btn btn-primary"><Icon name="requests" size={16} /> Request a clip</Link> : <Link to="/incidents" className="btn btn-primary">All incidents <Icon name="arrow" size={16} /></Link>}
      >
        <p>Signed in as {me!.name}, {me!.unit}.</p>
      </PageHead>

      {staff && (
        <div className="stats">
          <Stat label="Pending review" value={pending} sub={pending ? 'Auto-sends after 60 s' : 'Queue is clear'} tone={pending ? 't-alarm' : undefined} to="/review" />
          <Stat label="Clip requests waiting" value={reqPending} sub="From police, for FIR" to="/requests" />
          <Stat label="Cameras online" value={<>{online}<span className="dim">/{db.cameras.filter((c) => c.enabled).length}</span></>} sub={faulty ? `${faulty} offline or frozen` : 'All enabled cameras live'} tone={faulty ? 't-medium' : undefined} to="/cameras" />
          <Stat label="Incidents, 30 days" value={inc.filter((i) => now - new Date(i.time).getTime() < 30 * DAY && i.status !== 'False alarm').length} sub={`${inc.filter((i) => i.status === 'False alarm').length} false alarms`} to="/incidents" />
        </div>
      )}

      <div className="grid grid-overview">
        <div className="col">
          {focus && (
            <section className="block block-flush" aria-labelledby="focus-h">
              <div className="block-head pad"><h2 id="focus-h">{focus.title}</h2><span className="mono muted">{focus.rows.length}</span></div>
              {focus.rows.length ? <IncidentTable rows={focus.rows} compact /> : <p className="muted pad-text">Nothing waiting for you.</p>}
            </section>
          )}
          {role === 'police' && (
            <section className="block" aria-labelledby="mine-h">
              <div className="block-head"><h2 id="mine-h">My clip requests</h2><Link to="/requests" className="link">Open</Link></div>
              {myReqs.length === 0 ? <p className="muted">No requests yet.</p> : (
                <ul className="mini-list">
                  {myReqs.map((r) => (
                    <li key={r.id}>
                      <span className="mono">{r.id}</span>
                      <Link to={`/incidents/${r.incidentId}`} className="mono link">{r.incidentId}</Link>
                      <span className={cx('req', 'req-' + r.status.toLowerCase())}>{r.status}</span>
                      <span className="muted">{r.status === 'Approved' && r.expires ? `download until ${formatDate(r.expires)}` : formatRelative(r.created)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
          <section className="block block-flush" aria-labelledby="recent-h">
            <div className="block-head pad">
              <h2 id="recent-h">Latest incidents</h2>
              <Link to="/incidents" className="link">All {inc.length}</Link>
            </div>
            {inc.length ? <IncidentTable rows={inc.slice(0, 5)} compact /> : <Empty title="Nothing logged yet" />}
          </section>
        </div>

        <div className="side">
          <section className="block" aria-labelledby="status-h">
            <div className="block-head"><h2 id="status-h">By status</h2><span className="muted small">all time</span></div>
            <ul className="bars">
              {STATUS_ORDER.map((s) => {
                const n = inc.filter((i) => i.status === s).length;
                return (
                  <li key={s}>
                    <span className="bars-name"><StatusTag status={s} /></span>
                    <span className={cx('bars-track', statusClass(s))}><span style={{ width: `${(n / Math.max(1, inc.length)) * 100}%` }} /></span>
                    <span className="mono">{n}</span>
                  </li>
                );
              })}
            </ul>
          </section>
          <section className="block" aria-labelledby="sev-h">
            <div className="block-head"><h2 id="sev-h">By severity</h2><span className="muted small">excluding false alarms</span></div>
            <div className="sev-split">
              {(['High', 'Medium', 'Low'] as Severity[]).map((s) => (
                <div key={s} className={`sev-box tone-box-${s.toLowerCase()}`}>
                  <span className="mono sev-n">{sev(s)}</span>
                  <SevTag severity={s} />
                </div>
              ))}
            </div>
          </section>
          <section className="block" aria-labelledby="cams-h">
            <div className="block-head"><h2 id="cams-h">Cameras</h2>{can(role, 'viewCameras') && <Link to="/cameras" className="link">Manage</Link>}</div>
            <ul className="cam-list">
              {db.cameras.map((c) => (
                <li key={c.id}>
                  <span className={cx('dot', `dot-${c.health}`)} aria-hidden="true" />
                  <span className="cam-name">{c.name}<span className="mono muted"> {c.id}</span></span>
                  <span className={cx('health', `health-${c.health}`)}>{c.health === 'live' ? 'Online' : c.health === 'disabled' ? 'Disabled' : c.health === 'frozen' ? 'Frozen' : 'Offline'}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <section className="block" aria-labelledby="trend-h">
        <div className="block-head">
          <h2 id="trend-h">Incidents per camera</h2>
          <Segmented<'7' | '30'> label="Trend period" value={span} onChange={setSpan} options={[{ value: '7', label: '7 days' }, { value: '30', label: '30 days' }]} />
        </div>
        <div className="trend">
          {trend.map((t) => (
            <div key={t.c.id} className="trend-row">
              <span className="trend-name">{t.c.name} <span className="mono muted">{t.c.id}</span></span>
              <span className="trend-cols" style={{ gridTemplateColumns: `repeat(${days}, 1fr)` }}>
                {t.cols.map((n, k) => <span key={k} className="trend-col" title={`${n} incidents`}><span style={{ height: `${(n / peak) * 100}%` }} /></span>)}
              </span>
              <span className="mono">{t.total}</span>
            </div>
          ))}
        </div>
        <p className="muted small">One column per day, oldest on the left. False alarms are not counted. {inc[0] && <>Latest: <SevTag severity={sevOf(inc[0], db.settings).severity} /> {inc[0].id}.</>}</p>
      </section>
    </>
  );
}
