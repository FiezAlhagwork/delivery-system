import Echo from 'laravel-echo';
import Pusher, { type ChannelAuthorizationCallback } from 'pusher-js';
import { getAuthToken } from '@/lib/api/client';
import { env } from '@/lib/env';

type ChannelAuthData = Parameters<ChannelAuthorizationCallback>[1];

export type AppEcho = Echo<'reverb'>;

/**
 * Creates the Echo client for the backend's Reverb server.
 * Call only inside useEffect (no window on the server), and only after GET /me succeeds.
 * Private channel auth asks Clerk for a fresh token each time (tokens are short-lived).
 */
export function createEcho(): AppEcho {
  const useTLS = env.NEXT_PUBLIC_REVERB_SCHEME === 'https';

  return new Echo({
    broadcaster: 'reverb',
    Pusher,
    key: env.NEXT_PUBLIC_REVERB_APP_KEY,
    wsHost: env.NEXT_PUBLIC_REVERB_HOST,
    wsPort: env.NEXT_PUBLIC_REVERB_PORT,
    wssPort: env.NEXT_PUBLIC_REVERB_PORT,
    forceTLS: useTLS,
    // Both names are needed. pusher-js gates WebSocket support on the 'ws' transport and,
    // under forceTLS, connects through it over wss://. With only ['wss'] it never connects.
    enabledTransports: ['ws', 'wss'],
    authorizer: (channel: { name: string }) => ({
      authorize: async (
        socketId: string,
        callback: ChannelAuthorizationCallback,
      ) => {
        try {
          const token = await getAuthToken();
          const res = await fetch(`${env.NEXT_PUBLIC_API_URL}/broadcasting/auth`, {
            method: 'POST',
            headers: {
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({ socket_id: socketId, channel_name: channel.name }),
          });
          if (!res.ok) {
            callback(new Error(`Channel auth failed: ${res.status}`), null);
            return;
          }
          callback(null, (await res.json()) as ChannelAuthData);
        } catch (e) {
          callback(e instanceof Error ? e : new Error('Channel auth failed'), null);
        }
      },
    }),
  });
}
