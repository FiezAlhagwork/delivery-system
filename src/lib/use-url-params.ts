'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

/**
 * List filters and page live in the URL (CLAUDE.md "Lists"). Reads a param, and replaces several at
 * once; an empty value removes the param. Pages using this must sit inside <Suspense>.
 */
export function useUrlParams() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const get = (key: string) => params.get(key) ?? '';

  const getPage = () => {
    const page = Number(params.get('page'));
    return Number.isInteger(page) && page > 0 ? page : 1;
  };

  const set = (updates: Record<string, string | number | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === '') next.delete(key);
      else next.set(key, String(value));
    }
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  return { get, getPage, set };
}
