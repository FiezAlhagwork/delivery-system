'use client';

import { useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { ConnectionStatus } from '@/components/layout/ConnectionIndicator';
import type { RealtimeOrderQueued } from '@/lib/api/types';
import { env } from '@/lib/env';
import { playAlertSound } from './alert-sound';
import { createEcho } from './echo';
import { invalidateKeys, OFFICE_EVENTS, RECONNECT_KEYS, SOUND_EVENT, USER_EVENTS } from './events';

const StatusContext = createContext<ConnectionStatus>('connecting');

/** The socket state, for the header indicator and the dashboard's polling fallback. */
export const useRealtimeStatus = () => useContext(StatusContext);

/**
 * The only place that talks to Echo. Mounted by the dashboard layout after GET /me succeeds,
 * disconnected when it unmounts (sign out). Components never subscribe to Echo themselves.
 */
export function RealtimeProvider({ userId, children }: { userId: number; children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const everConnected = useRef(false);

  useEffect(() => {
    const echo = createEcho();
    const connection = echo.connector.pusher.connection;

    const onStateChange = ({ current }: { current: string }) => {
      if (current === 'connected') {
        // Events may have been missed while offline: refetch what the office looks at.
        if (everConnected.current) invalidateKeys(queryClient, RECONNECT_KEYS);
        everConnected.current = true;
        setStatus('connected');
      } else if (current === 'connecting' && !everConnected.current) {
        setStatus('connecting');
      } else {
        setStatus('disconnected');
      }
    };
    // Dev only: say why the socket failed (e.g. 4009 origin not allowed, 4001 wrong app key).
    const onError = (error: unknown) => {
      if (env.isDev) console.warn('[realtime] connection error', error);
    };
    connection.bind('state_change', onStateChange);
    connection.bind('error', onError);

    const office = echo.private('office');
    for (const [event, keys] of Object.entries(OFFICE_EVENTS)) {
      office.listen(`.${event}`, () => invalidateKeys(queryClient, keys));
    }
    office.listen(`.${SOUND_EVENT}`, (payload: RealtimeOrderQueued) => {
      // No sound on the devices of whoever queued it: they did it themselves.
      if (payload.play_sound && payload.by?.id !== userId) playAlertSound();
    });

    const own = echo.private(`user.${userId}`);
    for (const [event, keys] of Object.entries(USER_EVENTS)) {
      own.listen(`.${event}`, () => invalidateKeys(queryClient, keys));
    }

    return () => {
      // Unbind first, so a late event from this (old) client never overwrites the status.
      connection.unbind('state_change', onStateChange);
      connection.unbind('error', onError);
      everConnected.current = false;
      echo.disconnect();
    };
  }, [queryClient, userId]);

  return <StatusContext value={status}>{children}</StatusContext>;
}
