import { api } from '@/lib/api/client';
import type { CaptainDetail, CaptainInput, CaptainWithStatus } from '@/lib/api/types';
import type { CaptainListParams } from './keys';

type Item<T> = { data: T };

export async function listCaptains({ q, includeInactive }: CaptainListParams) {
  const { data } = await api.get<{ data: CaptainWithStatus[] }>('/captains', {
    params: { q: q || undefined, include_inactive: includeInactive ? 1 : undefined },
  });
  return data.data;
}

export async function getCaptain(id: number) {
  const { data } = await api.get<Item<CaptainDetail>>(`/captains/${id}`);
  return data.data;
}

export async function createCaptain(input: CaptainInput) {
  const { data } = await api.post<Item<CaptainWithStatus>>('/captains', input);
  return data.data;
}

export async function updateCaptain(id: number, input: CaptainInput) {
  const { data } = await api.put<Item<CaptainWithStatus>>(`/captains/${id}`, input);
  return data.data;
}

export async function markAbsent(id: number, note: string | null) {
  const { data } = await api.post<Item<CaptainWithStatus>>(`/captains/${id}/absent`, { note });
  return data.data;
}

export async function markPresent(id: number) {
  const { data } = await api.post<Item<CaptainWithStatus>>(`/captains/${id}/present`);
  return data.data;
}

export async function deactivateCaptain(id: number) {
  const { data } = await api.post<Item<CaptainWithStatus>>(`/captains/${id}/deactivate`);
  return data.data;
}

export async function activateCaptain(id: number) {
  const { data } = await api.post<Item<CaptainWithStatus>>(`/captains/${id}/activate`);
  return data.data;
}

/** Available captains by queue, then busy ones, then full ones (`selectable: false`). */
export async function listSelectableCaptains() {
  const { data } = await api.get<{ data: CaptainWithStatus[] }>('/captains/selectable');
  return data.data;
}
