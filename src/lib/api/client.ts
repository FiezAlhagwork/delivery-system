import axios from 'axios';
import { env } from '@/lib/env';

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
