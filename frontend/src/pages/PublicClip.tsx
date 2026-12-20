import { useParams } from 'react-router-dom';
import { Icon, Mark } from '../components/Icon';
import { CameraFeed } from '../components/CameraFeed';
import { SevTag, Viewfinder } from '../components/ui';
import { useStore } from '../data/Store';
import { sevOf, vehiclesText } from '../lib/derive';
import { formatDateTime, mapsUrl } from '../lib/format';

/** The signed, read-only link sent in the SMS (FR-ALR-04). Opens without sign-in and expires. */
export function PublicClip() {
  const { token } = useParams();
  const { db, now } = useStore();
  const inc = db.incidents.find((i) => i.linkToken === token);
  const expires = inc ? new Date(inc.time).getTime() + db.settings.linkHours * 3_600_000 : 0;

  return (
    <div className="public">
      <header className="public-head"><Mark size={24} /> <span>Aegis Eye</span><span className="muted small">Accident alert link · read-only</span></header>
      {!inc || expires < now ? (
        <section className="block public-card">
          <h1>This link has expired</h1>
          <p className="muted">Alert links work for {db.settings.linkHours} hours. Ask the control room for the incident details.</p>
        </section>
      ) : (() => {
        const s = sevOf(inc, db.settings);
        return (
          <section className="public-card">
            <p className="eyebrow mono">{inc.id}</p>
            <h1>Accident at {inc.camera.name} <SevTag severity={s.severity} large /></h1>
            <p className="muted">{formatDateTime(inc.time)} PKT · {inc.camera.address}, near {inc.camera.landmark}</p>
            <Viewfinder label={<span className="mono">Clip · {inc.clip.before + inc.clip.after} s</span>} meta={<span className="mono">{inc.cameraId}</span>}>
              <div className="vf-media">
                <CameraFeed>
                  {inc.clip.ready ? <span className="vf-play" aria-hidden="true"><Icon name="play" size={28} /></span> : <p className="vf-over">Clip processing. Refresh in a few seconds.</p>}
                </CameraFeed>
              </div>
            </Viewfinder>
            <dl className="kv kv-4">
              <div><dt>Severity</dt><dd><SevTag severity={s.severity} /></dd></div>
              <div><dt>Vehicles</dt><dd className="cap">{vehiclesText(inc)}</dd></div>
              <div><dt>Status</dt><dd>{inc.status}</dd></div>
              <div><dt>Link expires</dt><dd className="mono">{formatDateTime(new Date(expires).toISOString())}</dd></div>
            </dl>
            <a className="btn btn-primary btn-wide" href={mapsUrl(inc.camera.lat, inc.camera.lng)} target="_blank" rel="noreferrer"><Icon name="map" size={16} /> Open location in Google Maps</a>
            <p className="muted small mono break">SHA-256 {inc.clip.ready ? inc.clip.sha256 : 'pending'}</p>
          </section>
        );
      })()}
    </div>
  );
}
