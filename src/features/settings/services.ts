import { api } from '@/lib/api/client';
import type {
  Area,
  AreaInput,
  CancelReason,
  CancelReasonInput,
  PublicSettings,
  Settings,
  SettingsInput,
} from '@/lib/api/types';

type Item<T> = { data: T };

export async function getSettings() {
  const { data } = await api.get<Item<Settings>>('/settings');
  return data.data;
}

/** Only the fields sent are changed (minProperties: 1). */
export async function updateSettings(input: SettingsInput) {
  const { data } = await api.put<Item<Settings>>('/settings', input);
  return data.data;
}

export async function uploadLogo(file: File) {
  const body = new FormData();
  body.append('logo', file);
  const { data } = await api.post<Item<Settings>>('/settings/logo', body);
  return data.data;
}

export async function listCancelReasons(activeOnly: boolean) {
  const { data } = await api.get<{ data: CancelReason[] }>('/cancel-reasons', {
    params: { active_only: activeOnly ? undefined : 0 },
  });
  return data.data;
}

export async function createCancelReason(input: CancelReasonInput) {
  const { data } = await api.post<Item<CancelReason>>('/cancel-reasons', input);
  return data.data;
}

export async function updateCancelReason(id: number, input: CancelReasonInput) {
  const { data } = await api.put<Item<CancelReason>>(`/cancel-reasons/${id}`, input);
  return data.data;
}

/** Active areas by name; `activeOnly=false` (settings.manage only) adds the disabled ones. */
export async function listAreas(activeOnly: boolean) {
  const { data } = await api.get<{ data: Area[] }>('/areas', { params: { active_only: activeOnly ? undefined : 0 } });
  return data.data;
}

export async function createArea(input: AreaInput) {
  const { data } = await api.post<Item<Area>>('/areas', input);
  return data.data;
}

export async function updateArea(id: number, input: AreaInput) {
  const { data } = await api.put<Item<Area>>(`/areas/${id}`, input);
  return data.data;
}

/** Operational settings for both roles (default fee, alert minutes...). */
export async function getPublicSettings() {
  const { data } = await api.get<Item<PublicSettings>>('/settings/public');
  return data.data;
}
