import type { Metadata } from 'next';
import { IBM_Plex_Sans_Arabic } from 'next/font/google';
import type { ReactNode } from 'react';
import '@/styles/globals.css';
import { Providers } from './providers';

// Neutral placeholder. The office name comes from GET /settings at runtime.
export const metadata: Metadata = {
  title: 'لوحة التحكم',
};

// The app font, loaded here only. Downloaded at build time and served with the app (no request to
// Google at runtime). Feeds the --font-sans token in globals.css.
const appFont = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-app',
  display: 'swap',
});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={appFont.variable}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
