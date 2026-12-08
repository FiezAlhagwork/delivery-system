'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

type Updates = Record<string, string | number | null>;

/**
 * List filters and page live in the URL (CLAUDE.md "Lists"). Reads a param, and replaces several at
 * once; an empty value removes the param. Pages using this must sit inside <Suspense>.
 */
export function useUrlParams() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const get = (key: string) => params.get(key) ?? '';

  /** A positive integer param (ids, order numbers), or null. */
  const getInt = (key: string) => {
    const value = get(key);
    const n = Number(value);
    return value && Number.isInteger(n) && n > 0 ? n : null;
  };

  const getPage = () => getInt('page') ?? 1;

  const set = (updates: Updates) => {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === '') next.delete(key);
      else next.set(key, String(value));
    }
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  /** A filter change starts again from page 1. */
  const setFilter = (updates: Updates) => set({ ...updates, page: null });

  /** Page 1 is the default, so it is left out of the URL. */
  const setPage = (page: number) => set({ page: page > 1 ? page : null });

  return { get, getInt, getPage, set, setFilter, setPage };
}
