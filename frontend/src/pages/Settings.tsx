import { useState } from 'react';
import { Icon } from '../components/Icon';
import { Field, PageHead, Segmented, Switch } from '../components/ui';
import { useStore } from '../data/Store';
import { defaultSettings } from '../data/seed';
import { useTheme, type ThemeChoice } from '../hooks/Theme';
import { formatRelative } from '../lib/format';
import type { Lang, Settings as S } from '../types';

const NUM: Array<{ key: keyof S; label: string; unit: string; step: number; hint?: string }> = [
  { key: 'reviewTimeout', label: 'Review timeout', unit: 's', step: 5, hint: 'Pending detections auto-send after this.' },
  { key: 'cooldown', label: 'Cooldown per camera', unit: 's', step: 5, hint: 'No new incident on the same camera within this time.' },
  { key: 'clipBefore', label: 'Clip before the crash', unit: 's', step: 1 },
  { key: 'clipAfter', label: 'Clip after the crash', unit: 's', step: 1 },
  { key: 'checkRate', label: 'Check rate', unit: '/s per camera', step: 0.5 },
  { key: 'maxCameras', label: 'Maximum live cameras', unit: 'cameras', step: 1, hint: 'Set from the measured CPU capacity.' },
  { key: 'linkHours', label: 'Clip link expiry', unit: 'h', step: 1 },
  { key: 'downloadDays', label: 'Approved download window', unit: 'days', step: 1 },
];

export function Settings() {
  const { db, updateSettings, resetDemo } = useStore();
  const { choice, setChoice } = useTheme();
  const [d, setD] = useState<S>(() => structuredClone(db.settings));
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [test, setTest] = useState('');
  const set = <K extends keyof S>(k: K, v: S[K]) => { setD((x) => ({ ...x, [k]: v })); setMsg(''); };

  function save() {
    if (!(d.review < d.autoSend)) { setErr('The review threshold must be lower than the auto-send threshold.'); return; }
    if (!(d.mediumFrom < d.highFrom)) { setErr('The Medium cut-off must be lower than the High cut-off.'); return; }
    setErr('');
    const changed: string[] = [];
    for (const k of Object.keys(d) as (keyof S)[]) {
      const a = JSON.stringify(db.settings[k]), b = JSON.stringify(d[k]);
      if (a !== b && k !== 'gateway') changed.push(`${k}: ${a} to ${b}`);
    }
    updateSettings(d, changed);
    setMsg(changed.length ? `${changed.length} ${changed.length === 1 ? 'setting' : 'settings'} saved and applied without a restart.` : 'Nothing changed.');
  }

  return (
    <>
      <PageHead title="Settings" actions={<button type="button" className="btn btn-primary" onClick={save}>Save changes</button>}>
        <p>Changes apply at once and are written to the activity log with the old and new values.</p>
      </PageHead>
      {(msg || err) && <p className={err ? 'form-error' : 'notice'} role="status">{err || msg}</p>}

      <div className="settings">
        <section className="block" aria-labelledby="alr-h">
          <h2 id="alr-h">Alert numbers</h2>
          <p className="muted small">Default helpline numbers, used for cameras that have none of their own.</p>
          <div className="hl">
            {d.helplines.map((h, k) => (
              <div key={k} className="hl-row">
                <input className="mono" value={h.number} aria-label="Number" onChange={(e) => set('helplines', d.helplines.map((x, j) => (j === k ? { ...x, number: e.target.value } : x)))} />
                <input value={h.label} aria-label="Who" onChange={(e) => set('helplines', d.helplines.map((x, j) => (j === k ? { ...x, label: e.target.value } : x)))} />
                <select className="select" value={h.lang} aria-label="SMS language" onChange={(e) => set('helplines', d.helplines.map((x, j) => (j === k ? { ...x, lang: e.target.value as Lang } : x)))}>
                  <option value="both">English + Urdu</option><option value="en">English</option><option value="ur">Urdu</option>
                </select>
                <button type="button" className="icon-btn" aria-label="Remove" onClick={() => set('helplines', d.helplines.filter((_, j) => j !== k))}><Icon name="trash" size={14} /></button>
              </div>
            ))}
            <button type="button" className="link small" onClick={() => set('helplines', [...d.helplines, { number: '', label: '', lang: 'both' }])}>+ Add number</button>
          </div>
          <div className="set-line">
            <span><b>Email backup</b><span className="muted small"> Same details plus the PDF report and clip (or its link above 20 MB).</span></span>
            <Switch checked={d.emailBackup} label="Email backup" onChange={() => set('emailBackup', !d.emailBackup)} />
          </div>
          {d.emailBackup && <Field label="Email addresses" hint="Separate with commas."><input value={d.emails.join(', ')} onChange={(e) => set('emails', e.target.value.split(',').map((x) => x.trim()).filter(Boolean))} /></Field>}
          <div className="gw">
            <span className={d.gateway.state === 'Connected' ? 'dlv dlv-delivered' : 'dlv dlv-failed'}>{d.gateway.state}</span>
            <span><b>{d.gateway.name}</b> <span className="muted small">balance {d.gateway.balance} · checked {formatRelative(d.gateway.lastCheck)}</span></span>
            <span className="row-actions">
              <button type="button" className="btn btn-small" onClick={() => setTest('Test SMS sent to 0321 4000000 in English and Urdu: delivered.')}><Icon name="phone" size={14} /> Send test SMS</button>
              <button type="button" className="btn btn-small" onClick={() => setTest(`Test email sent to ${d.emails[0] ?? 'no address'}: 250 OK.`)}><Icon name="mail" size={14} /> Send test email</button>
            </span>
          </div>
          {test && <p className="ok small"><Icon name="check" size={14} /> {test}</p>}
        </section>

        <section className="block" aria-labelledby="thr-h">
          <h2 id="thr-h">Confidence routing</h2>
          <div className="route">
            <div className="route-bar" role="img" aria-label={`Ignore below ${d.review}, review from ${d.review} to ${d.autoSend}, auto-send from ${d.autoSend}`}>
              <span className="rb-ignore" style={{ width: `${d.review * 100}%` }}>Ignored</span>
              <span className="rb-review" style={{ width: `${(d.autoSend - d.review) * 100}%` }}>Review</span>
              <span className="rb-auto" style={{ width: `${(1 - d.autoSend) * 100}%` }}>Auto-send</span>
            </div>
          </div>
          <div className="form-row form-row-3">
            <Field label="Ignore below"><input className="mono" value={d.review.toFixed(2)} readOnly /></Field>
            <Field label="Review threshold"><input className="mono" type="number" step={0.01} min={0} max={1} value={d.review} onChange={(e) => set('review', Number(e.target.value))} /></Field>
            <Field label="Auto-send threshold"><input className="mono" type="number" step={0.01} min={0} max={1} value={d.autoSend} onChange={(e) => set('autoSend', Number(e.target.value))} /></Field>
          </div>
          <p className="muted small">Below the review threshold a detection is ignored. The review threshold must stay below the auto-send threshold.</p>
          <div className="set-line">
            <span><b>2-of-3 rule</b><span className="muted small"> Confirm only when 2 of the last 3 checks are positive.</span></span>
            <Switch checked={d.twoOfThree} label="2-of-3 rule" onChange={() => set('twoOfThree', !d.twoOfThree)} />
          </div>
          <h3 className="sub-h">Severity cut-offs</h3>
          <div className="form-row form-row-3">
            <Field label="Medium from"><input className="mono" type="number" step={0.01} value={d.mediumFrom} onChange={(e) => set('mediumFrom', Number(e.target.value))} /></Field>
            <Field label="High from"><input className="mono" type="number" step={0.01} value={d.highFrom} onChange={(e) => set('highFrom', Number(e.target.value))} /></Field>
            <Field label="Vehicle confidence"><input className="mono" type="number" step={0.05} value={d.vehicleConf} onChange={(e) => set('vehicleConf', Number(e.target.value))} /></Field>
          </div>
          <p className="muted small">Cut-offs are calibrated on 30 hand-labelled clips before the final demo.</p>
        </section>

        <section className="block" aria-labelledby="tim-h">
          <h2 id="tim-h">Timings and capacity</h2>
          <div className="num-grid">
            {NUM.map((n) => (
              <Field key={n.key} label={n.label} hint={n.hint}>
                <span className="unit-input"><input className="mono" type="number" step={n.step} value={d[n.key] as number} onChange={(e) => set(n.key, Number(e.target.value) as never)} /><span className="muted small">{n.unit}</span></span>
              </Field>
            ))}
          </div>
        </section>

        <section className="block" aria-labelledby="app-h">
          <h2 id="app-h">This browser</h2>
          <div className="set-line">
            <span><b>Theme</b></span>
            <Segmented<ThemeChoice> label="Theme" value={choice} onChange={setChoice} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'system', label: 'System' }]} />
          </div>
          <div className="set-line">
            <span><b>Sample data</b><span className="muted small"> Part 1 runs without a backend. Reset puts the sample incidents, users and cameras back.</span></span>
            <button type="button" className="btn btn-small" onClick={() => { resetDemo(); setD(defaultSettings(Date.now())); }}>Reset sample data</button>
          </div>
        </section>
      </div>
    </>
  );
}
