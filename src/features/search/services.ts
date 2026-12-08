import { api } from '@/lib/api/client';
import type { SearchResult } from '@/lib/api/types';

/** Order number (up to 7 digits) or a mobile in any form. At most 10 of each. */
export async function quickSearch(q: string) {
  const { data } = await api.get<{ data: SearchResult }>('/search', { params: { q } });
  return data.data;
}
