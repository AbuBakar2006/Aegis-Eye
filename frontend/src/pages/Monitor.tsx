import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CameraFeed } from '../components/CameraFeed';
import { Icon } from '../components/Icon';
import { PageHead, Segmented, SevTag, StatusTag, Viewfinder } from '../components/ui';
import { useStore } from '../data/Store';
import { sevOf } from '../lib/derive';
import { cx, formatRelative, formatTime } from '../lib/format';
import type { Camera } from '../types';

type Layout = '1' | '2' | '4';

export function Monitor() {
  const { db, now, simulateDetection } = useStore();
  const enabled = db.cameras.filter((c) => c.enabled);
  const [layout, setLayout] = useState<Layout>(enabled.length > 2 ? '4' : '2');
  const [focus, setFocus] = useState<string | null>(null);
  const [simCam, setSimCam] = useState(enabled.find((c) => c.health === 'live')?.id ?? '');
  const shown = focus ? enabled.filter((c) => c.id === focus) : enabled.slice(0, Number(layout));
  const recent = db.incidents.slice(0, 8);

  return (
    <>
      <PageHead
        eyebrow={<span className="mono">Check rate {db.settings.checkRate}/s per camera · cooldown {db.settings.cooldown} s · 2-of-3 rule {db.settings.twoOfThree ? 'on' : 'off'}</span>}
        title="Monitor"
        actions={
          <>
            <Segmented<Layout> label="Grid size" value={layout} onChange={(v) => { setLayout(v); setFocus(null); }} options={[{ value: '1', label: '1' }, { value: '2', label: '2' }, { value: '4', label: '4' }]} />
          </>
        }
      >
        <p>Live feeds of the enabled cameras with Model A and Model B boxes. Click a tile for a single large view. A new incident raises the alarm banner and sound on this page and the overview.</p>
      </PageHead>

      <div className="grid grid-monitor">
        <div className={cx('tiles', `tiles-${focus ? 1 : Math.min(Number(layout), Math.max(1, shown.length))}`)}>
          {shown.map((c) => {
            const last = db.incidents.find((i) => i.cameraId === c.id);
            const ring = last !== undefined && now - new Date(last.time).getTime() < 60_000;
            return <Tile key={c.id} cam={c} ring={ring} lastId={ring ? last.id : undefined} large={focus === c.id} onOpen={() => setFocus(focus === c.id ? null : c.id)} target={db.settings.checkRate} />;
          })}
        </div>

        <div className="side">
          <section className="block log" aria-labelledby="log-h">
            <div className="block-head">
              <h2 id="log-h">Detections</h2>
              <Link to="/incidents" className="link">All</Link>
            </div>
            <ol className="log-list">
              {recent.map((i) => {
                const s = sevOf(i, db.settings);
                return (
                  <li key={i.id}>
                    <Link to={`/incidents/${i.id}`} className={`log-row row-${s.severity.toLowerCase()}`}>
                      <span className="mono log-time">{formatTime(i.time, false)}</span>
                      <span className="log-main">
                        <span>{i.camera.name}</span>
                        <span className="muted small">{formatRelative(i.time)} · <StatusTag status={i.status} /></span>
                      </span>
                      <SevTag severity={s.severity} />
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="block sim" aria-labelledby="sim-h">
            <h2 id="sim-h">Demo: simulate a detection</h2>
            <p className="muted small">Part 1 has no detection engine. This creates a sample incident so the alarm banner, review queue and alerts can be shown.</p>
            <select className="select" value={simCam} onChange={(e) => setSimCam(e.target.value)} aria-label="Camera">
              {enabled.filter((c) => c.health === 'live').map((c) => <option key={c.id} value={c.id}>{c.id} {c.name}</option>)}
            </select>
            <div className="row-actions">
              <button type="button" className="btn" onClick={() => simCam && simulateDetection(simCam, 0.66)}>Uncertain (0.66)</button>
              <button type="button" className="btn" onClick={() => simCam && simulateDetection(simCam, 0.9)}>Certain (0.90)</button>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

function Tile({ cam, ring, lastId, large, onOpen, target }: { cam: Camera; ring: boolean; lastId?: string; large: boolean; onOpen: () => void; target: number }) {
  const live = cam.health === 'live';
  const slow = live && cam.checkRate < target;
  return (
    <article className={cx('tile', large && 'tile-large')} aria-label={cam.name}>
      <button type="button" className="tile-hit" onClick={onOpen} aria-label={large ? `Back to the grid` : `Open ${cam.name} large`}>
        <Viewfinder
          alarm={ring}
          label={
            <>
              <span className={cx('rec', live && 'rec-on', !live && 'rec-bad')}><i aria-hidden="true" />{live ? 'Live' : cam.health === 'frozen' ? 'Frozen' : 'Offline'}</span>
              <span className="mono">{cam.id}</span>
            </>
          }
          meta={<span className="mono">{live ? `${cam.fps} fps · ${cam.checkRate.toFixed(1)} checks/s` : `since ${formatTime(cam.healthSince, false)}`}</span>}
        >
          <div className="vf-media">
            <CameraFeed>
              {cam.health === 'offline' && <p className="vf-over">No frames for 5 s. Reconnecting every 10 s.</p>}
              {cam.health === 'frozen' && <p className="vf-over">Picture unchanged for 30 s.</p>}
            </CameraFeed>
            {ring && lastId && <p className="vf-over vf-over-alarm">Accident · {lastId}</p>}
          </div>
        </Viewfinder>
      </button>
      <div className="tile-foot">
        <span className="tile-name">{cam.name}</span>
        <span className="muted">{slow ? <span className="t-medium">Check rate below {target}/s: CPU busy</span> : cam.address}</span>
        <Icon name="expand" size={16} />
      </div>
    </article>
  );
}
