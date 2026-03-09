import { SESSIONS } from '@/lib/constants';
import type { SessionInfo } from '@/types/market';

export function getActiveSessions(): SessionInfo[] {
  const now = new Date();
  const utcHour = now.getUTCHours();

  return Object.entries(SESSIONS).map(([id, session]) => ({
    id,
    label: session.label,
    start: session.start,
    end: session.end,
    color: session.color,
    active: utcHour >= session.start && utcHour < session.end,
  }));
}

export function getCurrentSessionLabel(): string {
  const active = getActiveSessions().filter(s => s.active);
  if (active.length === 0) return 'Off-Hours';
  return active.map(s => s.label).join(' / ');
}

export function getSessionForTime(utcHour: number): SessionInfo[] {
  return Object.entries(SESSIONS)
    .filter(([, session]) => utcHour >= session.start && utcHour < session.end)
    .map(([id, session]) => ({
      id,
      label: session.label,
      start: session.start,
      end: session.end,
      color: session.color,
      active: true,
    }));
}
