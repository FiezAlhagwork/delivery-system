import { z } from 'zod';

/**
 * The only place that reads process.env.
 * Each variable is read explicitly so Next can inline NEXT_PUBLIC_* values at build time.
 */
const schema = z.object({
  NEXT_PUBLIC_API_URL: z.url(),
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string().startsWith('pk_'),
  NEXT_PUBLIC_REVERB_APP_KEY: z.string().min(1),
  NEXT_PUBLIC_REVERB_HOST: z.string().min(1),
  NEXT_PUBLIC_REVERB_PORT: z.coerce.number().int().positive(),
  NEXT_PUBLIC_REVERB_SCHEME: z.enum(['http', 'https']),
});

const parsed = schema.safeParse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  NEXT_PUBLIC_REVERB_APP_KEY: process.env.NEXT_PUBLIC_REVERB_APP_KEY,
  NEXT_PUBLIC_REVERB_HOST: process.env.NEXT_PUBLIC_REVERB_HOST,
  NEXT_PUBLIC_REVERB_PORT: process.env.NEXT_PUBLIC_REVERB_PORT,
  NEXT_PUBLIC_REVERB_SCHEME: process.env.NEXT_PUBLIC_REVERB_SCHEME,
});

if (!parsed.success) {
  throw new Error(
    `Invalid environment variables:\n${z.prettifyError(parsed.error)}\nSee .env.example.`,
  );
}

export const env = {
  ...parsed.data,
  isDev: process.env.NODE_ENV !== 'production',
  /** Origin without a trailing slash. */
  NEXT_PUBLIC_API_URL: parsed.data.NEXT_PUBLIC_API_URL.replace(/\/+$/, ''),
};
