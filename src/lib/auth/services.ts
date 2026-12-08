import { api } from '@/lib/api/client';
import type { Me } from '@/lib/api/types';

/** GET /me is a flat object, not wrapped in `data` (agreed with the backend). */
export async function getMe(): Promise<Me> {
  const { data } = await api.get<Me>('/me');
  return data;
}
