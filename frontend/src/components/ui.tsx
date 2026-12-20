import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cx, statusClass } from '../lib/format';
import type { Severity, Status } from '../types';

export function PageHead({ eyebrow, title, children, actions }: { eyebrow?: ReactNode; title: ReactNode; children?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="page-head" data-enter>
      <div className="page-head-text">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {children && <div className="page-head-sub">{children}</div>}
      </div>
      {actions && <div className="page-head-actions">{actions}</div>}
    </header>
  );
}

export function SevTag({ severity, large }: { severity: Severity; large?: boolean }) {
  return (
    <span className={cx('sev', `sev-${severity.toLowerCase()}`, large && 'sev-large')}>
      <i aria-hidden="true" />
      {severity}
    </span>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <p className="empty-title">{title}</p>
      {children && <p className="muted">{children}</p>}
    </div>
  );
}

export function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: Array<{ value: T; label: string }>; onChange: (v: T) => void }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} className={cx('seg-item', value === o.value && 'on')} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className={cx('switch', checked && 'on')} onClick={onChange}>
      <i aria-hidden="true" />
    </button>
  );
}

/** 0-1 scale with the Medium and High cut-offs marked and the score pinned on it. */
export function ScoreScale({ score, mediumFrom = 0.35, highFrom = 0.6 }: { score: number; mediumFrom?: number; highFrom?: number }) {
  const pos = Math.max(0, Math.min(1, score)) * 100;
  return (
    <div className="scale" role="img" aria-label={`Severity score ${score.toFixed(2)} on a 0 to 1 scale; Medium from ${mediumFrom}, High from ${highFrom}`}>
      <div className="scale-track">
        <span className="scale-band low" style={{ width: `${mediumFrom * 100}%` }} />
        <span className="scale-band medium" style={{ width: `${(highFrom - mediumFrom) * 100}%` }} />
        <span className="scale-band high" style={{ width: `${(1 - highFrom) * 100}%` }} />
        <span className="scale-pin" style={{ left: `${pos}%` }} />
      </div>
      <div className="scale-ticks mono">
        <span style={{ left: 0 }}>0</span>
        <span style={{ left: `${mediumFrom * 100}%` }}>{mediumFrom.toFixed(2)}</span>
        <span style={{ left: `${highFrom * 100}%` }}>{highFrom.toFixed(2)}</span>
        <span style={{ left: '100%' }}>1</span>
      </div>
    </div>
  );
}

export function StatusTag({ status }: { status: Status }) {
  return <span className={cx('st', statusClass(status))}><i aria-hidden="true" />{status}</span>;
}

/** Thin bar used in tables: the score, coloured by severity. */
export function MiniScore({ score, severity }: { score: number; severity: Severity }) {
  return (
    <span className="mini-score">
      <span className="mini-track"><span className={`mini-fill tone-${severity.toLowerCase()}`} style={{ width: `${Math.min(1, score) * 100}%` }} /></span>
      <span className="mono">{score.toFixed(2)}</span>
    </span>
  );
}

/** Seconds left before a pending detection auto-sends (FR-REV-06). */
export function Countdown({ deadline, now, total }: { deadline: string; now: number; total: number }) {
  const left = Math.max(0, Math.ceil((new Date(deadline).getTime() - now) / 1000));
  return (
    <span className={cx('count', left <= 15 && 'count-low')} role="timer" aria-label={`${left} seconds until it is sent automatically`}>
      <span className="count-track"><span style={{ width: `${(left / total) * 100}%` }} /></span>
      <span className="mono">{left} s</span>
    </span>
  );
}

/** Small modal used for reasons (reject, false alarm, delete) and confirmations. */
export function Dialog({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return (
    <div className="dlg-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dlg" role="dialog" aria-modal="true" aria-label={title}>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, hint, error, children }: { label: string; hint?: ReactNode; error?: string; children: ReactNode }) {
  return (
    <label className={cx('field', error && 'field-bad')}>
      <span className="field-label">{label}</span>
      {children}
      {error ? <span className="field-err">{error}</span> : hint && <span className="hint">{hint}</span>}
    </label>
  );
}

export function Stat({ label, value, sub, tone, to }: { label: string; value: ReactNode; sub?: ReactNode; tone?: string; to?: string }) {
  const inner = (
    <>
      <span className="stat-label">{label}</span>
      <span className={cx('stat-value mono', tone)}>{value}</span>
      {sub && <span className="stat-sub">{sub}</span>}
    </>
  );
  return to ? <Link to={to} className="stat stat-link">{inner}</Link> : <div className="stat">{inner}</div>;
}

/**
 * The frame every picture sits in: a video when there is one, otherwise a
 * viewfinder that says where the picture is. Corner brackets and the scan line
 * are the console's own signature, not decoration on top of footage.
 */
export function Viewfinder({ children, label, meta, alarm, still }: { children?: ReactNode; label?: ReactNode; meta?: ReactNode; alarm?: boolean; still?: ReactNode }) {
  return (
    <div className={cx('vf', alarm && 'vf-alarm')}>
      {children ?? (
        <div className="vf-still">
          <svg className="vf-road" viewBox="0 0 160 90" preserveAspectRatio="none" aria-hidden="true">
            <path d="M-10 90 L76 30 M170 90 L84 30 M48 90 L79 30 M112 90 L81 30" />
            <path className="vf-lane" d="M80 90 L80 30" />
            <path className="vf-horizon" d="M40 30 H120" />
          </svg>
          <span className="vf-scan" aria-hidden="true" />
          {still}
        </div>
      )}
      <span className="vf-corner tl" aria-hidden="true" />
      <span className="vf-corner tr" aria-hidden="true" />
      <span className="vf-corner bl" aria-hidden="true" />
      <span className="vf-corner br" aria-hidden="true" />
      {label && <div className="vf-label">{label}</div>}
      {meta && <div className="vf-meta">{meta}</div>}
    </div>
  );
}
