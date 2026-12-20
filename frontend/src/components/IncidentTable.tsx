import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../data/Store';
import { sevOf, vehiclesText } from '../lib/derive';
import { formatDate, formatRelative, formatTime } from '../lib/format';
import type { Incident } from '../types';
import { MiniScore, SevTag, StatusTag } from './ui';

/** SRS 3.1 Incidents columns: ID, time, camera, location, severity, vehicles, status. */
export function IncidentTable({ rows, compact }: { rows: Incident[]; compact?: boolean }) {
  const navigate = useNavigate();
  const { db } = useStore();
  return (
    <table className="ledger">
      <thead>
        <tr>
          <th scope="col">Incident</th>
          <th scope="col">Time (PKT)</th>
          <th scope="col">Camera and location</th>
          <th scope="col">Severity</th>
          {!compact && <th scope="col">Vehicles</th>}
          <th scope="col">Status</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((i) => {
          const s = sevOf(i, db.settings);
          return (
            <tr key={i.id} className={`row-${s.severity.toLowerCase()}`} onClick={() => navigate(`/incidents/${i.id}`)}>
              <td data-label="Incident"><Link to={`/incidents/${i.id}`} className="mono code-link" onClick={(e) => e.stopPropagation()}>{i.id}</Link></td>
              <td data-label="Time">
                <span className="cell-main mono">{formatTime(i.time)}</span>
                <span className="cell-sub">{formatDate(i.time)} · {formatRelative(i.time)}</span>
              </td>
              <td data-label="Camera">
                <span className="cell-main">{i.camera.name} <span className="mono muted">{i.cameraId}</span></span>
                <span className="cell-sub">{i.camera.address}</span>
              </td>
              <td data-label="Severity"><span className="sev-cell"><SevTag severity={s.severity} />{!compact && <MiniScore score={s.score} severity={s.severity} />}</span></td>
              {!compact && <td data-label="Vehicles"><span className="cell-main cap">{vehiclesText(i)}</span></td>}
              <td data-label="Status"><StatusTag status={i.status} /></td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
