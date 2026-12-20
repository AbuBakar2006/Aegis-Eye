import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Field, PageHead } from '../components/ui';
import { useStore } from '../data/Store';
import { formatDateTime, ROLE_LABEL } from '../lib/format';

export function Account() {
  const { me, changePassword, signOut } = useStore();
  const [cur, setCur] = useState('');
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [err, setErr] = useState('');
  const [ok, setOk] = useState(false);
  const navigate = useNavigate();

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!cur) return setErr('Enter your current password.');
    if (a.length < 10) return setErr('Use at least 10 characters.');
    if (a !== b) return setErr('The two new passwords differ.');
    setErr('');
    changePassword();
    setOk(true);
    setCur(''); setA(''); setB('');
    if (me!.mustChangePassword) navigate('/');
  }

  return (
    <>
      <PageHead title="My account">
        <p>{me!.name} · {ROLE_LABEL[me!.role]} · {me!.unit}</p>
      </PageHead>
      <div className="grid grid-cameras">
        <section className="block form-block" aria-labelledby="pw-h">
          <h2 id="pw-h">{me!.mustChangePassword ? 'Set a new password to continue' : 'Change password'}</h2>
          <form className="form" onSubmit={submit} noValidate>
            <Field label="Current password"><input type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} /></Field>
            <Field label="New password" hint="At least 10 characters."><input type="password" autoComplete="new-password" value={a} onChange={(e) => setA(e.target.value)} /></Field>
            <Field label="New password again"><input type="password" autoComplete="new-password" value={b} onChange={(e) => setB(e.target.value)} /></Field>
            {err && <p className="form-error">{err}</p>}
            {ok && <p className="ok small">Password changed.</p>}
            <div className="form-actions"><button type="submit" className="btn btn-primary">Change password</button></div>
          </form>
        </section>
        <section className="block" aria-labelledby="ses-h">
          <h2 id="ses-h">Session</h2>
          <dl className="kv kv-col">
            <div><dt>Username</dt><dd className="mono">{me!.username}</dd></div>
            <div><dt>Signed in</dt><dd className="mono">{me!.lastSignIn ? formatDateTime(me!.lastSignIn) : '-'}</dd></div>
            <div><dt>Session ends</dt><dd>after 8 hours{me!.role === 'operator' ? '' : ', or 30 minutes without activity'}</dd></div>
          </dl>
          <button type="button" className="btn" onClick={signOut}>Sign out</button>
        </section>
      </div>
    </>
  );
}
