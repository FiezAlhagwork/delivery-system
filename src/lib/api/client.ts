import axios from 'axios';
import { env } from '@/lib/env';
import { syncServerTime } from '@/lib/server-time';

type TokenGetter = () => Promise<string | null>;

let tokenGetter: TokenGetter | null = null;

/** Called once from providers.tsx with Clerk's getToken. */
export const setTokenGetter = (fn: TokenGetter | null) => {
  tokenGetter = fn;
};

/** Fresh Clerk token, for callers outside axios (e.g. the Echo channel authorizer). */
export const getAuthToken = async () => (await tokenGetter?.()) ?? null;

/** The single axios instance. Services use only this. */
export const api = axios.create({
  baseURL: `${env.NEXT_PUBLIC_API_URL}/api/v1`,
  headers: { Accept: 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const token = await tokenGetter?.();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Every response carries the server clock; live minutes are counted from it. */
const syncClock = (headers: unknown) => {
  if (headers && typeof headers === 'object' && 'x-server-time' in headers) {
    const value = (headers as Record<string, unknown>)['x-server-time'];
    if (typeof value === 'string') syncServerTime(value);
  }
};

api.interceptors.response.use(
  (response) => {
    syncClock(response.headers);
    return response;
  },
  (error: unknown) => {
    if (axios.isAxiosError(error)) syncClock(error.response?.headers);
    return Promise.reject(error);
  },
);
