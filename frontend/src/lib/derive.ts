import type { Incident, Settings } from '../types';
import { label, score } from './format';

export function sevOf(inc: Incident, s: Settings) {
  const sc = score(inc.breakdown);
  return { score: sc, severity: label(sc, s.mediumFrom, s.highFrom), provisional: inc.breakdown.stillness === null };
}

export function vehiclesText(inc: Incident): string {
  if (inc.vehicles.length === 0) return 'Unknown';
  return inc.vehicles.map((v) => `${v.count} ${v.cls}`).join(', ');
}
