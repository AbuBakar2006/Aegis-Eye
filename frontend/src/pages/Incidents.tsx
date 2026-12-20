import { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { IncidentTable } from '../components/IncidentTable';
import { Empty, PageHead } from '../components/ui';
import { useStore } from '../data/Store';
import { sevOf } from '../lib/derive';
import { STATUS_ORDER } from '../lib/format';

const PAGE = 8;

export function Incidents() {
  const { db } = useStore();
  const [q, setQ] = useState('');
  const [sev, setSev] = useState('All');
  const [status, setStatus] = useState('All');
  const [cam, setCam] = useState('All');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(0);

  const rows = useMemo(() => db.incidents.filter((i) => {
    if (sev !== 'All' && sevOf(i, db.settings).severity !== sev) return false;
    if (status !== 'All' && i.status !== status) return false;
    if (cam !== 'All' && i.cameraId !== cam) return false;
    const day = new Date(new Date(i.time).getTime() + 5 * 3_600_000).toISOString().slice(0, 10);
    if (from && day < from) return false;
    if (to && day > to) return false;
    if (q) {
      const hay = `${i.id} ${i.camera.name} ${i.cameraId} ${i.camera.address} ${i.vehicles.map((v) => v.cls).join(' ')}`.toLowerCase();
      if (!hay.includes(q.toLowerCase())) return false;
    }
    return true;
  }), [db, q, sev, status, cam, from, to]);

  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const p = Math.min(page, pages - 1);
  const filtered = q || sev !== 'All' || status !== 'All' || cam !== 'All' || from || to;
  const reset = () => { setQ(''); setSev('All'); setStatus('All'); setCam('All'); setFrom(''); setTo(''); setPage(0); };

  return (
    <>
      <PageHead eyebrow={<span className="mono">Newest first</span>} title="Incidents">
        <p className="tally">
          {STATUS_ORDER.map((s) => <span key={s}><b className="mono">{db.incidents.filter((i) => i.status === s).length}</b> {s.toLowerCase()}</span>)}
        </p>
      </PageHead>

      <div className="toolbar filters">
        <label className="search">
          <Icon name="search" size={16} />
          <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="ID, camera, road or vehicle" aria-label="Search incidents" />
        </label>
        <label className="fl"><span>From</span><input type="date" className="select" value={from} onChange={(e) => { setFrom(e.target.value); setPage(0); }} /></label>
        <label className="fl"><span>To</span><input type="date" className="select" value={to} onChange={(e) => { setTo(e.target.value); setPage(0); }} /></label>
        <label className="fl"><span>Camera</span>
          <select className="select" value={cam} onChange={(e) => { setCam(e.target.value); setPage(0); }}>
            <option value="All">All cameras</option>
            {db.cameras.map((c) => <option key={c.id} value={c.id}>{c.id} {c.name}</option>)}
          </select>
        </label>
        <label className="fl"><span>Severity</span>
          <select className="select" value={sev} onChange={(e) => { setSev(e.target.value); setPage(0); }}>
            {['All', 'High', 'Medium', 'Low'].map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="fl"><span>Status</span>
          <select className="select" value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }}>
            <option>All</option>
            {STATUS_ORDER.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        {filtered && <button type="button" className="link" onClick={reset}>Clear filters</button>}
      </div>

      <section className="block block-flush" aria-label="Incident list">
        {rows.length === 0 ? <Empty title="Nothing matches these filters" /> : <IncidentTable rows={rows.slice(p * PAGE, p * PAGE + PAGE)} />}
        <div className="paging">
          <span className="muted small">{rows.length ? `${p * PAGE + 1} to ${Math.min(rows.length, p * PAGE + PAGE)} of ${rows.length}` : '0 incidents'}</span>
          <span className="row-actions">
            <button type="button" className="btn btn-small" disabled={p === 0} onClick={() => setPage(p - 1)}><Icon name="back" size={14} /> Newer</button>
            <span className="mono small">Page {p + 1} of {pages}</span>
            <button type="button" className="btn btn-small" disabled={p >= pages - 1} onClick={() => setPage(p + 1)}>Older <Icon name="arrow" size={14} /></button>
          </span>
        </div>
      </section>
    </>
  );
}
