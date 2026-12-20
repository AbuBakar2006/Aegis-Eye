import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Dialog, Empty, Field, PageHead, SevTag } from '../components/ui';
import { useStore } from '../data/Store';
import { sevOf } from '../lib/derive';
import { cx, formatDate, formatDateTime, formatRelative } from '../lib/format';
import type { ClipRequest } from '../types';

export function ClipRequests() {
  const { me } = useStore();
  return me!.role === 'police' ? <PoliceView /> : <OperatorView />;
}

function ReqStatus({ r }: { r: ClipRequest }) {
  return <span className={cx('req', 'req-' + r.status.toLowerCase())}>{r.status}</span>;
}

function PoliceView() {
  const { db, me, requestClip, logClipView } = useStore();
  const mine = db.requests.filter((r) => r.officerId === me!.id);
  const eligible = db.incidents.filter((i) => i.status !== 'Pending review' && i.status !== 'False alarm');
  const [incident, setIncident] = useState(eligible[0]?.id ?? '');
  const [fir, setFir] = useState('');
  const [reason, setReason] = useState('');
  const [err, setErr] = useState('');
  const [sent, setSent] = useState('');

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!reason.trim()) { setErr('Say why the clip is needed.'); return; }
    requestClip(incident, fir.trim(), me!.unit, reason.trim());
    setSent(incident);
    setFir(''); setReason(''); setErr('');
  }

  return (
    <>
      <PageHead eyebrow={<span className="mono">{me!.unit}</span>} title="Clip requests">
        <p>Request the blackbox clip of an incident for an FIR. An operator approves it; you can then watch and download the clip, its SHA-256 file and the PDF report for {db.settings.downloadDays} days.</p>
      </PageHead>
      <div className="grid grid-cameras">
        <section className="block block-flush" aria-labelledby="mine-h">
          <div className="block-head pad"><h2 id="mine-h">My requests</h2><span className="mono muted">{mine.length}</span></div>
          {mine.length === 0 ? <Empty title="No requests yet" /> : (
            <ul className="reqs">
              {mine.map((r) => (
                <li key={r.id} className="req-item">
                  <div className="req-top">
                    <span className="mono">{r.id}</span>
                    <Link to={`/incidents/${r.incidentId}`} className="mono link">{r.incidentId}</Link>
                    <ReqStatus r={r} />
                    <span className="muted small">{formatRelative(r.created)}</span>
                  </div>
                  <p className="small"><span className="muted">{r.fir || 'FIR not filed yet'} · </span>{r.reason}</p>
                  {r.status === 'Approved' && r.expires && (
                    <div className="row-actions">
                      <button type="button" className="btn btn-small" onClick={() => logClipView(r.incidentId, 'Downloaded clip (.mp4 + .sha256)')}><Icon name="download" size={14} /> Clip + .sha256</button>
                      <button type="button" className="btn btn-small" onClick={() => logClipView(r.incidentId, 'Downloaded PDF report')}><Icon name="file" size={14} /> PDF report</button>
                      <span className="muted small">Available until {formatDate(r.expires)}</span>
                    </div>
                  )}
                  {r.status === 'Rejected' && <p className="small t-medium">Rejected by {r.decidedBy}: {r.decisionNote}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="block form-block" aria-labelledby="new-h">
          <h2 id="new-h">New request</h2>
          <form className="form" onSubmit={submit} noValidate>
            <Field label="Incident">
              <select className="select" value={incident} onChange={(e) => setIncident(e.target.value)}>
                {eligible.map((i) => <option key={i.id} value={i.id}>{i.id} · {i.camera.name} · {formatDateTime(i.time)}</option>)}
              </select>
            </Field>
            <Field label="FIR or case number" hint="Optional if the FIR is not filed yet."><input value={fir} onChange={(e) => setFir(e.target.value)} placeholder="FIR 1890/26" /></Field>
            <Field label="Police station"><input value={me!.unit} readOnly /></Field>
            <Field label="Reason" error={err}><textarea rows={4} value={reason} onChange={(e) => { setReason(e.target.value); setErr(''); }} placeholder="What the clip is needed for" /></Field>
            {sent && <p className="ok small"><Icon name="check" size={14} /> Request for {sent} sent. You will be told here when it is decided.</p>}
            <div className="form-actions"><button type="submit" className="btn btn-primary"><Icon name="requests" size={16} /> Send request</button></div>
          </form>
        </section>
      </div>
    </>
  );
}

function OperatorView() {
  const { db, decideRequest } = useStore();
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const pending = db.requests.filter((r) => r.status === 'Pending');
  const done = db.requests.filter((r) => r.status !== 'Pending');
  const name = (id: string) => db.users.find((u) => u.id === id)?.name ?? id;

  return (
    <>
      <PageHead title={pending.length ? <><em>{pending.length}</em> clip {pending.length === 1 ? 'request is' : 'requests are'} waiting.</> : 'No clip requests waiting.'}>
        <p>Police officers ask for clips for an FIR. Approving gives that officer {db.settings.downloadDays} days to watch and download the clip, its SHA-256 file and the report. Every view and download is logged.</p>
      </PageHead>

      {pending.length === 0 ? <section className="block"><Empty title="Nothing to decide" /></section> : (
        <div className="queue">
          {pending.map((r) => {
            const inc = db.incidents.find((i) => i.id === r.incidentId);
            return (
              <article key={r.id} className="q-card q-card-req">
                <div className="q-body">
                  <div className="q-top"><h2 className="mono">{r.id}</h2><ReqStatus r={r} /><span className="muted small">{formatRelative(r.created)}</span></div>
                  <dl className="kv kv-4">
                    <div><dt>Officer</dt><dd>{name(r.officerId)}</dd></div>
                    <div><dt>Police station</dt><dd>{r.station}</dd></div>
                    <div><dt>FIR or case</dt><dd className="mono">{r.fir || 'Not filed yet'}</dd></div>
                    <div><dt>Incident</dt><dd><Link to={`/incidents/${r.incidentId}`} className="mono link">{r.incidentId}</Link> {inc && <SevTag severity={sevOf(inc, db.settings).severity} />}</dd></div>
                  </dl>
                  <p className="req-reason">{r.reason}</p>
                  <div className="q-actions">
                    <button type="button" className="btn btn-primary" onClick={() => decideRequest(r.id, true)}><Icon name="check" size={16} /> Approve</button>
                    <button type="button" className="btn" onClick={() => setRejecting(r.id)}><Icon name="x" size={16} /> Reject</button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <section className="block block-flush" aria-labelledby="hist-h">
        <div className="block-head pad"><h2 id="hist-h">Decided</h2></div>
        <table className="ledger">
          <thead><tr><th>Request</th><th>Incident</th><th>Officer</th><th>FIR</th><th>Decision</th><th>By</th><th>Download until</th></tr></thead>
          <tbody>
            {done.map((r) => (
              <tr key={r.id}>
                <td data-label="Request" className="mono">{r.id}</td>
                <td data-label="Incident"><Link to={`/incidents/${r.incidentId}`} className="mono code-link">{r.incidentId}</Link></td>
                <td data-label="Officer"><span className="cell-main">{name(r.officerId)}</span><span className="cell-sub">{r.station}</span></td>
                <td data-label="FIR" className="mono">{r.fir || '-'}</td>
                <td data-label="Decision"><ReqStatus r={r} />{r.decisionNote && <span className="cell-sub">{r.decisionNote}</span>}</td>
                <td data-label="By"><span className="cell-main">{r.decidedBy}</span><span className="cell-sub mono">{r.decidedAt && formatDateTime(r.decidedAt)}</span></td>
                <td data-label="Until" className="mono">{r.expires ? formatDate(r.expires) : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {rejecting && (
        <Dialog title={`Reject ${rejecting}`} onClose={() => setRejecting(null)}>
          <Field label="Reason (required)" hint="The officer sees this reason."><input value={note} onChange={(e) => setNote(e.target.value)} autoFocus /></Field>
          <div className="form-actions">
            <button type="button" className="btn" onClick={() => setRejecting(null)}>Cancel</button>
            <button type="button" className="btn btn-primary" disabled={!note.trim()} onClick={() => { decideRequest(rejecting, false, note.trim()); setRejecting(null); setNote(''); }}>Reject</button>
          </div>
        </Dialog>
      )}
    </>
  );
}
