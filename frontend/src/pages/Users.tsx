import { useState, type FormEvent } from 'react';
import { Icon } from '../components/Icon';
import { Dialog, Field, PageHead } from '../components/ui';
import { useStore } from '../data/Store';
import { DEMO_PASSWORD } from '../data/seed';
import { cx, formatDateTime, ROLE_LABEL, ROLE_SHORT } from '../lib/format';
import { can, type Action } from '../lib/perm';
import type { Role, User } from '../types';

const ROLES: Role[] = ['admin', 'operator', 'dispatcher', 'rescue', 'police'];
const MATRIX: Array<[string, Action | 'clipPolice' | 'logOwn']> = [
  ['View live camera feeds', 'viewLive'],
  ['View incidents', 'viewIncidents'],
  ['Watch or download clips', 'clipPolice'],
  ['Confirm or reject detections', 'review'],
  ['Set Dispatched', 'setDispatched'],
  ['Set Resolved', 'setResolved'],
  ['Request a clip', 'requestClip'],
  ['Approve clip requests', 'decideRequest'],
  ['Cameras, users, settings, deletion', 'manageUsers'],
  ['Activity log', 'logOwn'],
];

export function Users() {
  const { db, me, saveUser, toggleUser, resetPassword } = useStore();
  const [edit, setEdit] = useState<User | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState('');

  function open(u?: User) {
    setIsNew(!u);
    setErr('');
    setEdit(u ? { ...u } : { id: 'u' + (db.users.length + 1), username: '', name: '', role: 'operator', phone: '', unit: '', active: true, failedSignIns: 0, mustChangePassword: true });
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!edit) return;
    if (!/^[a-z0-9.]{3,}$/.test(edit.username)) { setErr('Username: at least 3 lower-case letters, digits or dots.'); return; }
    if (isNew && db.users.some((u) => u.username === edit.username)) { setErr('This username is taken.'); return; }
    if (!edit.name.trim()) { setErr('Enter the full name.'); return; }
    saveUser(edit, isNew);
    setDone(isNew ? `${edit.username} created. Temporary password: ${DEMO_PASSWORD} (must be changed at first sign-in).` : `${edit.username} saved.`);
    setEdit(null);
  }

  const cell = (role: Role, a: (typeof MATRIX)[number][1]) => {
    if (a === 'clipPolice') return role === 'police' ? 'Approved only' : can(role, 'downloadClip') ? 'Yes' : 'Watch only';
    if (a === 'logOwn') return role === 'admin' ? 'All' : 'Own';
    return can(role, a) ? 'Yes' : 'No';
  };

  return (
    <>
      <PageHead title="Users" actions={<button type="button" className="btn btn-primary" onClick={() => open()}><Icon name="plus" size={16} /> Create user</button>}>
        <p>Only administrators create accounts, change roles, reset passwords and disable accounts. Each user has exactly one role.</p>
      </PageHead>
      {done && <p className="notice" role="status">{done} <button type="button" className="link" onClick={() => setDone('')}>Dismiss</button></p>}

      <section className="block block-flush" aria-label="User list">
        <table className="ledger">
          <thead><tr><th>Name</th><th>Username</th><th>Role</th><th>Station or unit</th><th>Phone</th><th>Last sign-in</th><th>Status</th><th><span className="sr">Actions</span></th></tr></thead>
          <tbody>
            {db.users.map((u) => {
              const locked = u.lockedUntil && new Date(u.lockedUntil).getTime() > Date.now();
              return (
                <tr key={u.id} className={cx(!u.active && 'row-off')}>
                  <td data-label="Name"><span className="cell-main">{u.name}</span>{u.id === me!.id && <span className="cell-sub">You</span>}</td>
                  <td data-label="Username" className="mono">{u.username}</td>
                  <td data-label="Role"><span className={`role role-${u.role}`}>{ROLE_SHORT[u.role]}</span></td>
                  <td data-label="Unit">{u.unit}</td>
                  <td data-label="Phone" className="mono">{u.phone}</td>
                  <td data-label="Last sign-in" className="mono small">{u.lastSignIn ? formatDateTime(u.lastSignIn) : 'Never'}</td>
                  <td data-label="Status">{!u.active ? <span className="acct acct-off">Disabled</span> : locked ? <span className="acct acct-locked">Locked</span> : u.mustChangePassword ? <span className="acct">Must change password</span> : <span className="acct acct-on">Active</span>}</td>
                  <td className="row-actions-cell">
                    <button type="button" className="btn btn-small" onClick={() => open(u)}>Edit</button>
                    <button type="button" className="btn btn-small" onClick={() => { resetPassword(u.id); setDone(`Password of ${u.username} reset. They must set a new one at next sign-in.`); }}>Reset password</button>
                    {u.id !== me!.id && <button type="button" className="btn btn-small" onClick={() => toggleUser(u.id)}>{u.active ? 'Disable' : 'Enable'}</button>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className="block block-flush" aria-labelledby="mx-h">
        <div className="block-head pad"><h2 id="mx-h">What each role can do</h2><span className="muted small">SRS permission matrix, enforced again by the server in Part 2</span></div>
        <table className="ledger matrix">
          <thead><tr><th>Action</th>{ROLES.map((r) => <th key={r}>{ROLE_SHORT[r]}</th>)}</tr></thead>
          <tbody>
            {MATRIX.map(([label, a]) => (
              <tr key={label}><td>{label}</td>{ROLES.map((r) => { const v = cell(r, a); return <td key={r} className={cx('mx', v === 'No' ? 'mx-no' : 'mx-yes')}>{v}</td>; })}</tr>
            ))}
          </tbody>
        </table>
      </section>

      {edit && (
        <Dialog title={isNew ? 'Create user' : `Edit ${edit.username}`} onClose={() => setEdit(null)}>
          <form className="form" onSubmit={submit} noValidate>
            <div className="form-row">
              <Field label="Full name"><input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} autoFocus /></Field>
              <Field label="Username"><input className="mono" value={edit.username} disabled={!isNew} onChange={(e) => setEdit({ ...edit, username: e.target.value.toLowerCase() })} /></Field>
            </div>
            <Field label="Role">
              <select className="select" value={edit.role} onChange={(e) => setEdit({ ...edit, role: e.target.value as Role })}>
                {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
              </select>
            </Field>
            <div className="form-row">
              <Field label="Station or unit"><input value={edit.unit} onChange={(e) => setEdit({ ...edit, unit: e.target.value })} /></Field>
              <Field label="Phone"><input className="mono" value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} /></Field>
            </div>
            {isNew && <p className="hint">A temporary password is set; the user must change it at first sign-in.</p>}
            {err && <p className="form-error">{err}</p>}
            <div className="form-actions"><button type="button" className="btn" onClick={() => setEdit(null)}>Cancel</button><button type="submit" className="btn btn-primary">{isNew ? 'Create user' : 'Save'}</button></div>
          </form>
        </Dialog>
      )}
    </>
  );
}
