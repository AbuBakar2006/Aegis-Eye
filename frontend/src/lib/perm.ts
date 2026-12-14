import type { Role } from '../types';

// SRS Table 4 (permission matrix). The Part 2 server enforces the same table (FR-AUTH-03).
export type Action =
  | 'viewLive'
  | 'viewIncidents'
  | 'watchClip'
  | 'downloadClip'
  | 'review'
  | 'setDispatched'
  | 'setResolved'
  | 'requestClip'
  | 'decideRequest'
  | 'downloadReport'
  | 'manageCameras'
  | 'viewCameras'
  | 'manageUsers'
  | 'changeSettings'
  | 'deleteRecords'
  | 'viewAllLog'
  | 'addNote';

const M: Record<Action, Role[]> = {
  viewLive: ['admin', 'operator'],
  viewIncidents: ['admin', 'operator', 'dispatcher', 'rescue', 'police'],
  watchClip: ['admin', 'operator', 'dispatcher', 'rescue'], // police: approved requests only
  downloadClip: ['admin', 'operator'], // police: approved requests only
  review: ['admin', 'operator'],
  setDispatched: ['admin', 'operator', 'dispatcher'],
  setResolved: ['admin', 'operator', 'dispatcher', 'rescue'],
  requestClip: ['police'],
  decideRequest: ['admin', 'operator'],
  downloadReport: ['admin', 'operator', 'dispatcher', 'rescue', 'police'],
  manageCameras: ['admin'],
  viewCameras: ['admin', 'operator'],
  manageUsers: ['admin'],
  changeSettings: ['admin'],
  deleteRecords: ['admin'],
  viewAllLog: ['admin'],
  addNote: ['admin', 'operator', 'dispatcher', 'rescue'],
};

export function can(role: Role | undefined, action: Action): boolean {
  return role !== undefined && M[action].includes(role);
}

export interface NavItem {
  to: string;
  label: string;
  icon: 'overview' | 'monitor' | 'review' | 'incidents' | 'requests' | 'cameras' | 'users' | 'log' | 'settings';
  roles: Role[];
}

// SRS Table 7: pages and the roles that see them.
export const NAV: NavItem[] = [
  { to: '/', label: 'Overview', icon: 'overview', roles: ['admin', 'operator', 'dispatcher', 'rescue', 'police'] },
  { to: '/monitor', label: 'Monitor', icon: 'monitor', roles: ['admin', 'operator'] },
  { to: '/review', label: 'Review queue', icon: 'review', roles: ['admin', 'operator'] },
  { to: '/incidents', label: 'Incidents', icon: 'incidents', roles: ['admin', 'operator', 'dispatcher', 'rescue', 'police'] },
  { to: '/requests', label: 'Clip requests', icon: 'requests', roles: ['admin', 'operator', 'police'] },
  { to: '/cameras', label: 'Cameras', icon: 'cameras', roles: ['admin', 'operator'] },
  { to: '/users', label: 'Users', icon: 'users', roles: ['admin'] },
  { to: '/log', label: 'Activity log', icon: 'log', roles: ['admin', 'operator', 'dispatcher', 'rescue', 'police'] },
  { to: '/settings', label: 'Settings', icon: 'settings', roles: ['admin'] },
];
