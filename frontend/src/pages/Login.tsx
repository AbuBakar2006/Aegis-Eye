import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Icon, Mark } from '../components/Icon';
import { useStore } from '../data/Store';
import { DEMO_PASSWORD } from '../data/seed';
import { ROLE_LABEL } from '../lib/format';

export function Login() {
  const { me, db, signIn } = useStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const loc = useLocation() as { state?: { from?: string } };

  if (me) return <Navigate to="/" replace />;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Enter your username and password.');
      return;
    }
    const r = signIn(username, password);
    if (!r.ok) setError(r.message);
    else navigate(r.mustChange ? '/account' : (loc.state?.from ?? '/'), { replace: true });
  }

  const demo = db.users.filter((u) => u.active && !u.lockedUntil);

  return (
    <div className="login">
      <section className="login-card" aria-labelledby="login-h">
        <div className="login-brand"><Mark size={34} /><span>Aegis Eye</span></div>
        <h1 id="login-h">Sign in</h1>
        <p className="muted">Road accident detection for fixed traffic cameras. Accounts are created by an administrator; there is no self sign-up.</p>
        <form className="form" onSubmit={submit} noValidate>
          <label className="field">
            <span className="field-label">Username</span>
            <input autoComplete="username" value={username} onChange={(e) => { setUsername(e.target.value); setError(''); }} placeholder="e.g. sana.operator" />
          </label>
          <label className="field">
            <span className="field-label">Password</span>
            <input type="password" autoComplete="current-password" value={password} onChange={(e) => { setPassword(e.target.value); setError(''); }} />
          </label>
          {error && <p className="form-error" role="alert"><Icon name="lock" size={16} /> {error}</p>}
          <button type="submit" className="btn btn-primary btn-wide">Sign in</button>
          <p className="hint">5 wrong passwords in a row lock the account for 15 minutes. Sessions end after 8 hours.</p>
        </form>
      </section>
      <aside className="login-demo" aria-labelledby="demo-h">
        <h2 id="demo-h">Sample accounts</h2>
        <p className="muted small">Part 1 runs on sample data. Every account uses the password <span className="mono">{DEMO_PASSWORD}</span>. Pick one to fill the form.</p>
        <ul className="demo-list">
          {demo.map((u) => (
            <li key={u.id}>
              <button type="button" onClick={() => { setUsername(u.username); setPassword(DEMO_PASSWORD); setError(''); }}>
                <span className="demo-role">{ROLE_LABEL[u.role]}</span>
                <span className="demo-name">{u.name}</span>
                <span className="mono muted">{u.username}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
