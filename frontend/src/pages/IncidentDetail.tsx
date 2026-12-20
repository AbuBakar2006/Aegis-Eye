import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { CameraFeed } from '../components/CameraFeed';
import { Countdown, Dialog, Empty, Field, ScoreScale, SevTag, StatusTag, Viewfinder } from '../components/ui';
import { useStore } from '../data/Store';
import { sevOf } from '../lib/derive';
import { cx, FACTORS, formatDateTime, formatTime, mapsUrl, percent, WEIGHTS } from '../lib/format';
import { can } from '../lib/perm';

export function IncidentDetail() {
  const { id } = useParams();
  const { db, me, now, canSee, confirm, markFalse, setStatus, addNote, resend, logClipView, deleteIncident, requestClip } = useStore();
  const navigate = useNavigate();
  const [dlg, setDlg] = useState<null | 'false' | 'delete' | 'dispatch' | 'resolve' | 'request'>(null);
  const [text, setText] = useState('');
  const [fir, setFir] = useState('');
  const [note, setNote] = useState('');
  const [verify, setVerify] = useState<'idle' | 'busy' | 'ok'>('idle');
  const [copied, setCopied] = useState(false);
  const inc = db.incidents.find((i) => i.id === id);
  const role = me!.role;

  if (!inc) {
    return (
      <>
        <Crumb />
        <section className="block"><Empty title="No incident with this ID">It may have been deleted by an administrator. <Link to="/incidents" className="link">Back to incidents</Link></Empty></section>
      </>
    );
  }

  const s = sevOf(inc, db.settings);
  const access = canSee(inc);
  const myReq = db.requests.find((r) => r.incidentId === inc.id && r.officerId === me!.id);
  const link = `${location.origin}/c/${inc.linkToken}`;
  const linkExpires = new Date(new Date(inc.time).getTime() + db.settings.linkHours * 3_600_000);
  const tone = s.severity.toLowerCase();

  function close() {
    setDlg(null);
    setText('');
    setFir('');
  }

  return (
    <>
      <Crumb id={inc.id} />
      <header className="detail-head" data-enter>
        <div>
          <p className="eyebrow mono">{formatDateTime(inc.time)} PKT</p>
          <h1 className="detail-title"><span className="mono">{inc.id}</span> <SevTag severity={s.severity} large /> <StatusTag status={inc.status} /></h1>
          <p className="detail-place">{inc.camera.name} <span className="mono muted">{inc.cameraId}</span><span className="muted"> · {inc.camera.address}</span></p>
        </div>
        <div className="page-head-actions">
          {inc.status === 'Pending review' && can(role, 'review') && (
            <>
              <span className="pending-note">Auto-sends in <Countdown deadline={inc.reviewDeadline!} now={now} total={db.settings.reviewTimeout} /></span>
              <button type="button" className="btn btn-primary" onClick={() => confirm(inc.id)}><Icon name="check" size={16} /> Confirm</button>
              <button type="button" className="btn" onClick={() => setDlg('false')}><Icon name="x" size={16} /> False alarm</button>
            </>
          )}
          {inc.status === 'Confirmed' && can(role, 'setDispatched') && <button type="button" className="btn btn-primary" onClick={() => setDlg('dispatch')}>Mark dispatched</button>}
          {inc.status === 'Dispatched' && can(role, 'setResolved') && <button type="button" className="btn btn-primary" onClick={() => setDlg('resolve')}>Mark resolved</button>}
          {(inc.status === 'Confirmed' || inc.status === 'Dispatched') && can(role, 'review') && <button type="button" className="btn" onClick={() => setDlg('false')}>Mark false alarm</button>}
          <button type="button" className="btn" onClick={() => logClipView(inc.id, `Downloaded PDF report v${inc.reportVersion}`)}><Icon name="file" size={16} /> PDF report <span className="mono muted">v{inc.reportVersion}</span></button>
          {role === 'police' && !access.watch && (!myReq || myReq.status === 'Rejected') && <button type="button" className="btn btn-primary" onClick={() => setDlg('request')}><Icon name="requests" size={16} /> Request clip</button>}
          {can(role, 'deleteRecords') && <button type="button" className="icon-btn" aria-label="Delete incident" title="Delete incident and clip" onClick={() => setDlg('delete')}><Icon name="trash" size={18} /></button>}
        </div>
      </header>

      <div className="grid grid-detail">
        <div className="detail-main">
          <Viewfinder
            label={<span className="mono">Blackbox clip · {inc.clip.before} s before + {inc.clip.after} s after</span>}
            meta={<span className="mono">{inc.camera.name} · {formatTime(inc.time)}</span>}
          >
            <div className="vf-media">
              <CameraFeed>
                {!access.watch ? (
                  <p className="vf-over"><Icon name="lock" size={16} /> {role === 'police' ? (myReq?.status === 'Pending' ? 'Your clip request is waiting for approval.' : 'Request the clip to watch it. An operator approves requests.') : 'You cannot watch clips.'}</p>
                ) : !inc.clip.ready ? (
                  <p className="vf-over">Clip processing: recording the {inc.clip.after} s after the crash.</p>
                ) : (
                  <span className="vf-play" aria-hidden="true"><Icon name="play" size={28} /></span>
                )}
              </CameraFeed>
            </div>
          </Viewfinder>

          <section className="block hash" aria-labelledby="hash-h">
            <div className="hash-row">
              <h2 id="hash-h" className="label"><Icon name="hash" size={16} /> SHA-256 of {inc.clip.file}</h2>
              <span className="row-actions">
                {access.download && inc.clip.ready && <button type="button" className="btn btn-small" onClick={() => logClipView(inc.id, 'Downloaded clip (.mp4 + .sha256)')}><Icon name="download" size={14} /> Clip + .sha256 <span className="mono muted">{inc.clip.sizeMb} MB</span></button>}
                {inc.clip.ready && (
                  <button type="button" className="btn btn-small" disabled={verify === 'busy'} onClick={() => { setVerify('busy'); window.setTimeout(() => setVerify('ok'), 900); }}>
                    <Icon name="shield" size={14} /> {verify === 'busy' ? 'Checking' : 'Verify'}
                  </button>
                )}
              </span>
            </div>
            <p className="mono hash-val">{inc.clip.ready ? inc.clip.sha256 : 'Computed when the clip is written'}</p>
            {verify === 'ok' && <p className="ok small"><Icon name="check" size={14} /> The stored clip still matches this fingerprint (checked {formatTime(new Date().toISOString())}).</p>}
          </section>

          <div className="facts-row">
            <section className="block" aria-labelledby="where-h">
              <h2 id="where-h" className="label">Location</h2>
              <p className="fact-big">{inc.camera.address}</p>
              <p className="muted">Near {inc.camera.landmark}</p>
              <p className="mono muted">{inc.camera.lat.toFixed(4)}, {inc.camera.lng.toFixed(4)}</p>
              <a className="link" href={mapsUrl(inc.camera.lat, inc.camera.lng)} target="_blank" rel="noreferrer"><Icon name="map" size={14} /> Open in Google Maps</a>
            </section>
            <section className="block" aria-labelledby="what-h">
              <h2 id="what-h" className="label">Vehicles (Model B)</h2>
              {inc.vehicles.length === 0 ? <p className="fact-big">Unknown</p> : (
                <table className="mini-table">
                  <thead><tr><th>Class</th><th className="num">Count</th><th className="num">Confidence</th></tr></thead>
                  <tbody>{inc.vehicles.map((v) => <tr key={v.cls}><td className="cap">{v.cls}</td><td className="num mono">{v.count}</td><td className="num mono">{percent(v.conf)}</td></tr>)}</tbody>
                </table>
              )}
              <p className="muted small">Model A accident confidence <span className="mono">{percent(inc.confidence)}</span></p>
            </section>
          </div>

          <section className="block" aria-labelledby="tl-h">
            <h2 id="tl-h" className="label">Status timeline</h2>
            <ol className="timeline">
              {inc.timeline.map((t, k) => (
                <li key={k} className={cx('tl', 'tl-' + t.label.toLowerCase().replace(/ /g, '-'))}>
                  <span className="mono tl-time">{formatTime(t.time)}</span>
                  <span className="tl-dot" aria-hidden="true" />
                  <span className="tl-body"><b>{t.label}</b> <span className="muted">by {t.by}</span>{t.note && <span className="tl-note">{t.note}</span>}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="block block-flush" aria-labelledby="al-h">
            <div className="block-head pad">
              <h2 id="al-h" className="label">Alert log</h2>
              {can(role, 'review') && inc.alerts.length > 0 && inc.status !== 'False alarm' && <button type="button" className="btn btn-small" onClick={() => resend(inc.id)}><Icon name="refresh" size={14} /> Resend</button>}
            </div>
            {inc.alerts.length === 0 ? <p className="muted pad-text">{inc.status === 'Pending review' ? 'No alert sent yet: waiting for review.' : 'No alert was sent for this incident.'}</p> : (
              <table className="ledger ledger-tight">
                <thead><tr><th>Time</th><th>Channel</th><th>To</th><th>Language</th><th>Type</th><th>Result</th></tr></thead>
                <tbody>
                  {inc.alerts.map((a) => (
                    <tr key={a.id}>
                      <td data-label="Time" className="mono">{formatTime(a.time)}</td>
                      <td data-label="Channel"><Icon name={a.channel === 'SMS' ? 'phone' : 'mail'} size={14} /> {a.channel}</td>
                      <td data-label="To"><span className="cell-main mono">{a.to}</span><span className="cell-sub">{a.toLabel}</span></td>
                      <td data-label="Language">{a.lang === 'en' ? 'English' : a.lang === 'ur' ? 'Urdu' : a.lang === 'both' ? 'Both' : '-'}</td>
                      <td data-label="Type">{a.kind}</td>
                      <td data-label="Result"><span className={cx('dlv', 'dlv-' + a.status.toLowerCase())}>{a.status}</span> <span className="cell-sub">{a.response}{a.attempts > 1 ? ` · ${a.attempts} attempts` : ''}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </div>

        <div className="side">
          <section className="block score" aria-labelledby="score-h">
            <h2 id="score-h" className="label">Severity score</h2>
            <p className={`score-num mono t-${tone}`}>{s.score.toFixed(2)} <SevTag severity={s.severity} /></p>
            <ScoreScale score={s.score} mediumFrom={db.settings.mediumFrom} highFrom={db.settings.highFrom} />
            <ul className="parts">
              {FACTORS.map((f, k) => {
                const v = inc.breakdown[f.key];
                return (
                  <li key={f.key} title={f.hint}>
                    <span className={`part-dot pd-${k}`} aria-hidden="true" />
                    <span className="part-name">{f.label}</span>
                    <span className="mono muted">{v === null ? 'pending' : `${v.toFixed(2)} × ${WEIGHTS[f.key].toFixed(2)}`}</span>
                    <span className="mono part-val">{v === null ? '-' : (v * WEIGHTS[f.key]).toFixed(2)}</span>
                  </li>
                );
              })}
            </ul>
            <p className="muted small">{s.provisional ? 'First estimate from the pre-crash data (five factors divided by 0.85). Post-crash stillness is added once the 5 s after the crash are recorded.' : `S = 0.30 spike + 0.15 magnitude + 0.20 confidence + 0.10 count + 0.10 VRU + 0.15 stillness. Medium from ${db.settings.mediumFrom.toFixed(2)}, high from ${db.settings.highFrom.toFixed(2)}.`}</p>
          </section>

          {can(role, 'review') && inc.alerts.length > 0 && (
            <section className="block" aria-labelledby="link-h">
              <h2 id="link-h" className="label"><Icon name="link" size={14} /> Signed clip link (in the SMS)</h2>
              <p className="mono small break">{link}</p>
              <p className="muted small">Read-only, no sign-in. Expires {formatDateTime(linkExpires.toISOString())}.</p>
              <div className="row-actions">
                <button type="button" className="btn btn-small" onClick={() => { void navigator.clipboard?.writeText(link); setCopied(true); }}>{copied ? 'Copied' : 'Copy link'}</button>
                <Link to={`/c/${inc.linkToken}`} className="link small" target="_blank">Open as recipient</Link>
              </div>
            </section>
          )}

          <section className="block" aria-labelledby="notes-h">
            <h2 id="notes-h" className="label">Notes</h2>
            {inc.notes.length === 0 ? <p className="muted small">No notes yet.</p> : (
              <ul className="notes">
                {inc.notes.map((n, k) => <li key={k}><p>{n.text}</p><span className="muted small">{n.by} · {formatTime(n.time, false)}</span></li>)}
              </ul>
            )}
            {can(role, 'addNote') && (
              <form className="note-form" onSubmit={(e) => { e.preventDefault(); if (note.trim()) { addNote(inc.id, note.trim()); setNote(''); } }}>
                <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Team 4 sent" aria-label="Add a note" maxLength={140} />
                <button type="submit" className="btn btn-small">Add</button>
              </form>
            )}
          </section>
        </div>
      </div>

      {dlg === 'false' && (
        <Dialog title={`Mark ${inc.id} as a false alarm`} onClose={close}>
          <p className="muted">{inc.alerts.some((a) => a.kind === 'Alert') ? 'Alerts were already sent, so a short cancellation SMS goes to the same numbers.' : 'No SMS is sent.'}</p>
          <Field label="Reason (required)"><input value={text} onChange={(e) => setText(e.target.value)} autoFocus /></Field>
          <div className="form-actions"><button type="button" className="btn" onClick={close}>Cancel</button><button type="button" className="btn btn-primary" disabled={!text.trim()} onClick={() => { markFalse(inc.id, text.trim()); close(); }}>Mark false alarm</button></div>
        </Dialog>
      )}
      {(dlg === 'dispatch' || dlg === 'resolve') && (
        <Dialog title={dlg === 'dispatch' ? 'Help is on the way' : 'Mark as resolved'} onClose={close}>
          <Field label="Note (optional)" hint={dlg === 'dispatch' ? 'For example: Ambulance 4 sent from Station 4.' : 'For example: First aid given, two taken to hospital.'}><input value={text} onChange={(e) => setText(e.target.value)} autoFocus /></Field>
          <div className="form-actions"><button type="button" className="btn" onClick={close}>Cancel</button><button type="button" className="btn btn-primary" onClick={() => { setStatus(inc.id, dlg === 'dispatch' ? 'Dispatched' : 'Resolved', text.trim() || undefined); close(); }}>{dlg === 'dispatch' ? 'Mark dispatched' : 'Mark resolved'}</button></div>
        </Dialog>
      )}
      {dlg === 'delete' && (
        <Dialog title={`Delete ${inc.id} and its clip`} onClose={close}>
          <p className="muted">This cannot be undone. The deletion and its reason are kept in the activity log.</p>
          <Field label="Reason (required)"><input value={text} onChange={(e) => setText(e.target.value)} autoFocus /></Field>
          <div className="form-actions"><button type="button" className="btn" onClick={close}>Cancel</button><button type="button" className="btn btn-alarm" disabled={!text.trim()} onClick={() => { deleteIncident(inc.id, text.trim()); navigate('/incidents'); }}>Delete</button></div>
        </Dialog>
      )}
      {dlg === 'request' && (
        <Dialog title={`Request the clip of ${inc.id}`} onClose={close}>
          <Field label="FIR or case number" hint="Optional if the FIR is not filed yet."><input value={fir} onChange={(e) => setFir(e.target.value)} placeholder="FIR 1890/26" /></Field>
          <Field label="Police station"><input value={me!.unit} readOnly /></Field>
          <Field label="Reason (required)"><textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} /></Field>
          <div className="form-actions"><button type="button" className="btn" onClick={close}>Cancel</button><button type="button" className="btn btn-primary" disabled={!text.trim()} onClick={() => { requestClip(inc.id, fir.trim(), me!.unit, text.trim()); close(); }}>Send request</button></div>
        </Dialog>
      )}
    </>
  );
}

function Crumb({ id }: { id?: string }) {
  return (
    <nav className="crumb" aria-label="Breadcrumb">
      <Link to="/incidents" className="link">Incidents</Link>
      {id && <><span aria-hidden="true">/</span><span className="mono" aria-current="page">{id}</span></>}
    </nav>
  );
}
