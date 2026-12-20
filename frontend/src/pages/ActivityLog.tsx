import { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { Empty, PageHead } from '../components/ui';
import { useStore } from '../data/Store';
import { cx, formatDateTime } from '../lib/format';
import { can } from '../lib/perm';

export function ActivityLog() {
  const { db, me } = useStore();
  const all = can(me!.role, 'viewAllLog');
  const [q, setQ] = useState('');
  const [user, setUser] = useState('All');
  const [action, setAction] = useState('All');
  const [date, setDate] = useState('');
  const name = (id: string) => (id === 'system' ? 'System' : db.users.find((u) => u.id === id)?.name ?? id);
  const base = all ? db.log : db.log.filter((l) => l.userId === me!.id);
  const actions = useMemo(() => [...new Set(base.map((l) => l.action))].sort(), [base]);

  const rows = base.filter((l) => {
    if (user !== 'All' && l.userId !== user) return false;
    if (action !== 'All' && l.action !== action) return false;
    if (date && new Date(new Date(l.time).getTime() + 5 * 3_600_000).toISOString().slice(0, 10) !== date) return false;
    if (q && !`${l.action} ${l.target} ${name(l.userId)}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  function exportCsv() {
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const csv = ['time,user,action,target,result,ip', ...rows.map((l) => [formatDateTime(l.time), name(l.userId), l.action, l.target, l.result, l.ip].map(esc).join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'aegis-activity-log.csv';
    a.click();
  }

  return (
    <>
      <PageHead title="Activity log" actions={all && <button type="button" className="btn" onClick={exportCsv}><Icon name="download" size={16} /> Export CSV</button>}>
        <p>{all ? 'Every sign-in, review, status change, clip view and download, request decision, camera, user and setting change. Entries cannot be edited or deleted.' : 'Your own actions. Administrators see everyone\'s.'}</p>
      </PageHead>
      <div className="toolbar filters">
        <label className="search"><Icon name="search" size={16} /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search action or target" aria-label="Search log" /></label>
        <label className="fl"><span>Date</span><input type="date" className="select" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        {all && (
          <label className="fl"><span>User</span>
            <select className="select" value={user} onChange={(e) => setUser(e.target.value)}>
              <option value="All">Everyone</option><option value="system">System</option>
              {db.users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </label>
        )}
        <label className="fl"><span>Action</span>
          <select className="select" value={action} onChange={(e) => setAction(e.target.value)}>
            <option>All</option>{actions.map((a) => <option key={a}>{a}</option>)}
          </select>
        </label>
      </div>
      <section className="block block-flush" aria-label="Log entries">
        {rows.length === 0 ? <Empty title="No entries match" /> : (
          <table className="ledger ledger-tight">
            <thead><tr><th>Time (PKT)</th><th>User</th><th>Action</th><th>Target</th><th>Result</th><th>IP address</th></tr></thead>
            <tbody>
              {rows.slice(0, 40).map((l) => (
                <tr key={l.id}>
                  <td data-label="Time" className="mono">{formatDateTime(l.time)}</td>
                  <td data-label="User">{name(l.userId)}</td>
                  <td data-label="Action">{l.action}</td>
                  <td data-label="Target" className="muted">{l.target}</td>
                  <td data-label="Result"><span className={cx('res', 'res-' + l.result.toLowerCase())}>{l.result}</span></td>
                  <td data-label="IP" className="mono muted">{l.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
