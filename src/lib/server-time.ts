'use client';

import { useEffect, useState } from 'react';

/**
 * Server clock offset (server − device), in ms. Live minutes (waiting / late) are counted from the
 * server's clock, never the PC clock: every API response carries `X-Server-Time`, and the dashboard
 * also sends `server_time`. Until the first response the offset is 0.
 */
let offsetMs = 0;

export function syncServerTime(serverIso: string | null | undefined) {
  if (!serverIso) return;
  const server = Date.parse(serverIso);
  if (!Number.isNaN(server)) offsetMs = server - Date.now();
}

/** The current server time in ms. */
export const serverNow = () => Date.now() + offsetMs;

/** Server time that re-renders every `intervalMs` (minutes are rounded down, so 30 s is enough). */
export function useServerNow(intervalMs = 30_000) {
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    const id = window.setInterval(() => setNow(serverNow()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

/** Whole minutes from an ISO time to `now` (rounded down, never negative). */
export function minutesSince(iso: string, now: number) {
  return Math.max(0, Math.floor((now - Date.parse(iso)) / 60_000));
}
