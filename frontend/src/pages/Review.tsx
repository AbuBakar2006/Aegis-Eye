import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { CameraFeed } from '../components/CameraFeed';
import { Countdown, Dialog, Empty, Field, PageHead, SevTag, StatusTag, Viewfinder } from '../components/ui';
import { useStore } from '../data/Store';
import { sevOf, vehiclesText } from '../lib/derive';
import { formatDateTime, formatRelative, formatTime, percent } from '../lib/format';

const REASONS = ['No collision: vehicles only stopped', 'Shadow, glare or camera shake', 'Parked or broken-down vehicle', 'Other'];

export function Review() {
  const { db, now, confirm, markFalse } = useStore();
  const [params, setParams] = useSearchParams();
  const rejecting = params.get('reject');
  const [reason, setReason] = useState(REASONS[0]);
  const [other, setOther] = useState('');
  const pending = db.incidents.filter((i) => i.status === 'Pending review');
  const reviewed = db.incidents.filter((i) => i.timeline.some((t) => t.label === 'Pending review') && i.status !== 'Pending review').slice(0, 6);
  const s = db.settings;

  function doReject() {
    if (!rejecting) return;
    const r = reason === 'Other' ? other.trim() : reason;
    if (!r) return;
    markFalse(rejecting, r);
    setParams({});
    setOther('');
  }

  return (
    <>
      <PageHead
        eyebrow={<span className="mono">Review band {s.review.toFixed(2)} to {s.autoSend.toFixed(2)} · auto-send after {s.reviewTimeout} s</span>}
        title={pending.length ? <><em>{pending.length}</em> {pending.length === 1 ? 'detection needs' : 'detections need'} a decision.</> : 'Review queue is clear.'}
      >
        <p>Model A was not sure about these. Confirm to send the SMS now, or reject as a false alarm with a reason. If nobody decides in time, the alert is sent automatically.</p>
      </PageHead>

      {pending.length === 0 ? (
        <section className="block"><Empty title="Nothing to review">Detections with confidence from {s.review.toFixed(2)} to {s.autoSend.toFixed(2)} appear here.</Empty></section>
      ) : (
        <div className="queue">
          {pending.map((i) => {
            const sv = sevOf(i, s);
            return (
              <article key={i.id} className="q-card" aria-labelledby={`q-${i.id}`}>
                <div className="q-media">
                  <Viewfinder alarm label={<span className="mono">Snapshot · {i.cameraId}</span>} meta={<span className="mono">{formatTime(i.time)}</span>}>
                    <div className="vf-media"><CameraFeed /></div>
                  </Viewfinder>
                  <div className="q-clip">
                    <Icon name="play" size={16} />
                    {i.clip.ready ? <span>Clip preview, {i.clip.before + i.clip.after} s</span> : <span className="muted">Clip processing: {i.clip.after} s after the crash still recording</span>}
                  </div>
                </div>
                <div className="q-body">
                  <div className="q-top">
                    <h2 id={`q-${i.id}`} className="mono">{i.id}</h2>
                    <Countdown deadline={i.reviewDeadline!} now={now} total={s.reviewTimeout} />
                  </div>
                  <p className="q-place">{i.camera.name}<span className="muted"> · {i.camera.address}</span></p>
                  <dl className="kv kv-4">
                    <div><dt>Model A confidence</dt><dd className="mono">{percent(i.confidence)}</dd></div>
                    <div><dt>Severity{sv.provisional ? ' (first estimate)' : ''}</dt><dd><SevTag severity={sv.severity} /> <span className="mono">{sv.score.toFixed(2)}</span></dd></div>
                    <div><dt>Vehicles</dt><dd className="cap">{vehiclesText(i)}</dd></div>
                    <div><dt>Detected</dt><dd className="mono">{formatRelative(i.time)}</dd></div>
                  </dl>
                  <div className="q-actions">
                    <button type="button" className="btn btn-primary btn-lg" onClick={() => confirm(i.id)}><Icon name="check" size={18} /> Confirm and send SMS</button>
                    <button type="button" className="btn btn-lg" onClick={() => setParams({ reject: i.id })}><Icon name="x" size={18} /> Reject as false alarm</button>
                    <Link to={`/incidents/${i.id}`} className="link">Details</Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <section className="block block-flush" aria-labelledby="done-h">
        <div className="block-head pad"><h2 id="done-h">Recently reviewed</h2></div>
        <table className="ledger">
          <thead><tr><th>Incident</th><th>Detected</th><th>Confidence</th><th>Outcome</th><th>By</th><th>Note</th></tr></thead>
          <tbody>
            {reviewed.map((i) => {
              const d = [...i.timeline].reverse().find((t) => t.label === 'Confirmed' || t.label === 'False alarm');
              return (
                <tr key={i.id}>
                  <td data-label="Incident"><Link className="mono code-link" to={`/incidents/${i.id}`}>{i.id}</Link></td>
                  <td data-label="Detected" className="mono">{formatDateTime(i.time)}</td>
                  <td data-label="Confidence" className="mono">{percent(i.confidence)}</td>
                  <td data-label="Outcome"><StatusTag status={i.status} /></td>
                  <td data-label="By">{d?.by === 'system' ? <span className="muted">system (timeout)</span> : d?.by}</td>
                  <td data-label="Note" className="muted">{d?.note}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {rejecting && (
        <Dialog title={`Reject ${rejecting} as a false alarm`} onClose={() => setParams({})}>
          <p className="muted">No SMS is sent. The reason is kept on the incident and in the activity log.</p>
          <div className="radio-list" role="radiogroup" aria-label="Reason">
            {REASONS.map((r) => (
              <label key={r} className="radio"><input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} /> {r}</label>
            ))}
          </div>
          {reason === 'Other' && <Field label="Reason"><input value={other} onChange={(e) => setOther(e.target.value)} autoFocus /></Field>}
          <div className="form-actions">
            <button type="button" className="btn" onClick={() => setParams({})}>Cancel</button>
            <button type="button" className="btn btn-primary" onClick={doReject} disabled={reason === 'Other' && !other.trim()}>Reject</button>
          </div>
        </Dialog>
      )}
    </>
  );
}
