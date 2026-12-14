import { useState, type FormEvent } from 'react';
import { Icon } from '../components/Icon';
import { CameraFeed } from '../components/CameraFeed';
import { Field, PageHead, Switch, Viewfinder } from '../components/ui';
import { useStore } from '../data/Store';
import { cx, formatRelative, mapsUrl } from '../lib/format';
import { can } from '../lib/perm';
import type { Camera, Helpline, Lang } from '../types';

interface Draft { id: string; name: string; streamUrl: string; address: string; lat: string; lng: string; landmark: string; helplines: Helpline[]; enabled: boolean }
type Errors = Partial<Record<keyof Draft, string>>;

const EMPTY: Draft = { id: '', name: '', streamUrl: '', address: '', lat: '', lng: '', landmark: '', helplines: [{ number: '1122', label: 'Rescue 1122', lang: 'both' }], enabled: true };

function validate(d: Draft, cams: Camera[], isNew: boolean): Errors {
  const e: Errors = {};
  if (!/^CAM-\d{2,3}$/.test(d.id.trim())) e.id = 'Use the form CAM-06.';
  else if (isNew && cams.some((c) => c.id === d.id.trim())) e.id = 'This ID is taken.';
  if (!d.name.trim()) e.name = 'Name the camera so operators can find it.';
  if (!/^(rtsp:\/\/|https?:\/\/)\S+$/.test(d.streamUrl.trim()) && !/^\d+$/.test(d.streamUrl.trim())) e.streamUrl = 'Must start with rtsp://, http:// or https://, or be a USB device number such as 0.';
  if (!d.address.trim()) e.address = 'The address goes into the SMS and the report.';
  const lat = Number(d.lat), lng = Number(d.lng);
  if (d.lat.trim() === '' || Number.isNaN(lat) || lat < -90 || lat > 90) e.lat = 'A number from -90 to 90.';
  if (d.lng.trim() === '' || Number.isNaN(lng) || lng < -180 || lng > 180) e.lng = 'A number from -180 to 180.';
  return e;
}

const HEALTH: Record<Camera['health'], string> = { live: 'Online', offline: 'Offline', frozen: 'Frozen', disabled: 'Disabled' };

export function Cameras() {
  const { db, me, saveCamera, toggleCamera } = useStore();
  const admin = can(me!.role, 'manageCameras');
  const [draft, setDraft] = useState<Draft>(() => toDraft(db.cameras[0]));
  const [editing, setEditing] = useState<string | null>(db.cameras[0]?.id ?? null);
  const [errors, setErrors] = useState<Errors>({});
  const [test, setTest] = useState<'idle' | 'busy' | 'ok' | 'fail'>('idle');
  const [notice, setNotice] = useState('');

  function toDraft(c?: Camera): Draft {
    if (!c) return EMPTY;
    return { id: c.id, name: c.name, streamUrl: c.streamUrl, address: c.address, lat: String(c.lat), lng: String(c.lng), landmark: c.landmark, helplines: c.helplines.map((h) => ({ ...h })), enabled: c.enabled };
  }
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => { setDraft((d) => ({ ...d, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };

  function startNew() {
    const n = db.cameras.length + 1;
    setEditing(null); setErrors({}); setTest('idle');
    setDraft({ ...EMPTY, id: `CAM-${String(n).padStart(2, '0')}` });
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const isNew = editing === null;
    const errs = validate(draft, db.cameras, isNew);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    const old = db.cameras.find((c) => c.id === editing);
    saveCamera({
      id: draft.id.trim(), name: draft.name.trim(), streamUrl: draft.streamUrl.trim(), address: draft.address.trim(), lat: Number(draft.lat), lng: Number(draft.lng), landmark: draft.landmark.trim(),
      helplines: draft.helplines.filter((h) => h.number.trim()), enabled: old?.enabled ?? false, health: old?.health ?? 'disabled', fps: old?.fps ?? 0, checkRate: old?.checkRate ?? 0, healthSince: old?.healthSince ?? new Date().toISOString(), scene: old?.scene ?? 1,
    }, isNew);
    setEditing(draft.id.trim());
    setNotice(`${draft.id} saved.${isNew ? ' Switch it on in the list to start watching.' : ''}`);
  }

  function runTest() {
    setTest('busy');
    window.setTimeout(() => setTest(/192\.168\.1\.24|^$/.test(draft.streamUrl.trim()) ? 'fail' : 'ok'), 1200);
  }

  return (
    <>
      <PageHead
        eyebrow={<span className="mono">{db.cameras.filter((c) => c.enabled).length} of max {db.settings.maxCameras} live cameras enabled</span>}
        title="Cameras"
        actions={admin && <button type="button" className="btn btn-primary" onClick={startNew}><Icon name="plus" size={16} /> Add camera</button>}
      >
        <p>{admin ? 'Each camera is set up once with its location and the helpline numbers that get its SMS. Disabled cameras are not read or checked.' : 'Read-only for operators. An administrator adds and edits cameras.'}</p>
      </PageHead>
      {notice && <p className="notice" role="status">{notice} <button type="button" className="link" onClick={() => setNotice('')}>Dismiss</button></p>}

      <div className={cx('grid', admin && 'grid-cameras')}>
        <section className="block block-flush" aria-labelledby="list-h">
          <div className="block-head pad"><h2 id="list-h">{db.cameras.length} cameras</h2></div>
          <ul className="cams">
            {db.cameras.map((c) => (
              <li key={c.id} className={cx('cam', !c.enabled && 'cam-off', editing === c.id && admin && 'cam-editing')}>
                {admin ? <Switch checked={c.enabled} label={`Watch ${c.name}`} onChange={() => { const r = toggleCamera(c.id); setNotice(r ?? ''); }} /> : <span className={cx('dot', `dot-${c.health}`)} aria-hidden="true" />}
                <div className="cam-body">
                  <p className="cam-title">{c.name} <span className="mono muted">{c.id}</span> <span className={cx('health', `health-${c.health}`)}>{HEALTH[c.health]}</span></p>
                  <p className="muted">{c.address} · near {c.landmark}</p>
                  <p className="cam-meta mono">
                    <span>{c.streamUrl}</span>
                    <a className="link" href={mapsUrl(c.lat, c.lng)} target="_blank" rel="noreferrer">{c.lat.toFixed(4)}, {c.lng.toFixed(4)}</a>
                    <span>{c.health === 'live' ? `${c.fps} fps · ${c.checkRate.toFixed(1)} checks/s` : c.health === 'disabled' ? 'not read' : `${HEALTH[c.health].toLowerCase()} ${formatRelative(c.healthSince)}`}</span>
                  </p>
                  <p className="small muted"><Icon name="phone" size={12} /> {c.helplines.length ? c.helplines.map((h) => `${h.number} (${h.lang === 'both' ? 'EN+UR' : h.lang.toUpperCase()})`).join(', ') : 'Default helpline numbers'}</p>
                </div>
                {admin && <div className="cam-actions"><button type="button" className="icon-btn" onClick={() => { setEditing(c.id); setDraft(toDraft(c)); setErrors({}); setTest('idle'); }} aria-label={`Edit ${c.name}`}><Icon name="edit" size={16} /></button></div>}
              </li>
            ))}
          </ul>
        </section>

        {admin && (
          <section className="block form-block" aria-labelledby="form-h">
            <h2 id="form-h">{editing ? <>Edit <span className="mono">{editing}</span></> : 'Add a camera'}</h2>
            <form className="form" onSubmit={submit} noValidate>
              <div className="form-row">
                <Field label="Camera ID" error={errors.id}><input value={draft.id} disabled={editing !== null} onChange={(e) => set('id', e.target.value)} /></Field>
                <Field label="Name" error={errors.name}><input value={draft.name} onChange={(e) => set('name', e.target.value)} placeholder="Jail Road, Shadman" /></Field>
              </div>
              <Field label="Stream URL" error={errors.streamUrl} hint="rtsp://, http(s):// or a USB device number. For the demo: the phone's IP Webcam address.">
                <div className="input-with">
                  <input className="mono" value={draft.streamUrl} onChange={(e) => { set('streamUrl', e.target.value); setTest('idle'); }} placeholder="http://192.168.1.30:8080/video" />
                  <button type="button" className="btn btn-small" onClick={runTest} disabled={test === 'busy'}><Icon name="plug" size={14} /> {test === 'busy' ? 'Testing' : 'Test connection'}</button>
                </div>
              </Field>
              {test === 'ok' && (
                <div className="test-ok">
                  <Viewfinder label={<span className="mono">Preview frame</span>} meta={<span className="mono">1280 x 720 · 25 fps</span>}><div className="vf-media"><CameraFeed /></div></Viewfinder>
                  <p className="ok small"><Icon name="check" size={14} /> Connected in 1.2 s.</p>
                </div>
              )}
              {test === 'fail' && <p className="form-error"><Icon name="x" size={14} /> No frame within 10 s: connection refused. Check the address and that the phone is on the same Wi-Fi.</p>}
              <Field label="Address" error={errors.address} hint="Printed in the SMS and the PDF report."><input value={draft.address} onChange={(e) => set('address', e.target.value)} /></Field>
              <div className="form-row form-row-3">
                <Field label="Latitude" error={errors.lat}><input className="mono" inputMode="decimal" value={draft.lat} onChange={(e) => set('lat', e.target.value)} /></Field>
                <Field label="Longitude" error={errors.lng}><input className="mono" inputMode="decimal" value={draft.lng} onChange={(e) => set('lng', e.target.value)} /></Field>
                <Field label="Nearest landmark"><input value={draft.landmark} onChange={(e) => set('landmark', e.target.value)} placeholder="Optional" /></Field>
              </div>
              <fieldset className="hl">
                <legend>Helpline numbers for this camera</legend>
                {draft.helplines.map((h, k) => (
                  <div key={k} className="hl-row">
                    <input className="mono" value={h.number} aria-label="Number" onChange={(e) => set('helplines', draft.helplines.map((x, j) => (j === k ? { ...x, number: e.target.value } : x)))} />
                    <input value={h.label} aria-label="Who" onChange={(e) => set('helplines', draft.helplines.map((x, j) => (j === k ? { ...x, label: e.target.value } : x)))} />
                    <select className="select" value={h.lang} aria-label="SMS language" onChange={(e) => set('helplines', draft.helplines.map((x, j) => (j === k ? { ...x, lang: e.target.value as Lang } : x)))}>
                      <option value="both">English + Urdu</option><option value="en">English</option><option value="ur">Urdu</option>
                    </select>
                    <button type="button" className="icon-btn" aria-label="Remove number" onClick={() => set('helplines', draft.helplines.filter((_, j) => j !== k))}><Icon name="trash" size={14} /></button>
                  </div>
                ))}
                <button type="button" className="link small" onClick={() => set('helplines', [...draft.helplines, { number: '', label: '', lang: 'both' }])}>+ Add number</button>
                <p className="hint">Leave empty to use the default numbers from Settings.</p>
              </fieldset>
              <div className="form-actions">
                {editing && <button type="button" className="btn" onClick={startNew}>New camera</button>}
                <button type="submit" className="btn btn-primary">{editing ? 'Save camera' : 'Add camera'}</button>
              </div>
            </form>
          </section>
        )}
      </div>
    </>
  );
}
