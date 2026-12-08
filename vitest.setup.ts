import '@testing-library/jest-dom/vitest';

// src/lib/env.ts validates these at import time. Dummy values: unit tests never hit the network.
Object.assign(process.env, {
  NEXT_PUBLIC_API_URL: 'http://api.test',
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: 'pk_test_dummy',
  NEXT_PUBLIC_REVERB_APP_KEY: 'test',
  NEXT_PUBLIC_REVERB_HOST: 'localhost',
  NEXT_PUBLIC_REVERB_PORT: '8080',
  NEXT_PUBLIC_REVERB_SCHEME: 'http',
});
