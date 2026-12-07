'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { customerKeys } from '@/features/customers/keys';
import { orderKeys } from '@/features/orders/keys';
import type { AreaInput, CancelReasonInput, SettingsInput } from '@/lib/api/types';
import { dashboardKey } from '@/lib/shared-keys';
import { areaKeys, cancelReasonKeys, settingsKeys } from './keys';
import {
  createArea,
  createCancelReason,
  getPublicSettings,
  getSettings,
  listAreas,
  listCancelReasons,
  updateArea,
  updateCancelReason,
  updateSettings,
  uploadLogo,
} from './services';

export function useSettings() {
  return useQuery({ queryKey: settingsKeys.detail(), queryFn: getSettings });
}

/** For both roles: default fee, captain limit, alert minutes. */
export function usePublicSettings() {
  return useQuery({ queryKey: settingsKeys.public(), queryFn: getPublicSettings });
}

/** Settings feed the dashboard (alert minutes, captain limit), so it is refetched too. */
function useInvalidateSettings() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: settingsKeys.all });
    void queryClient.invalidateQueries({ queryKey: dashboardKey });
  };
}

export function useUpdateSettings() {
  const invalidate = useInvalidateSettings();
  return useMutation({ mutationFn: (input: SettingsInput) => updateSettings(input), onSuccess: invalidate });
}

export function useUploadLogo() {
  const invalidate = useInvalidateSettings();
  return useMutation({ mutationFn: uploadLogo, onSuccess: invalidate });
}

export function useCancelReasons(activeOnly: boolean) {
  return useQuery({ queryKey: cancelReasonKeys.list(activeOnly), queryFn: () => listCancelReasons(activeOnly) });
}

export function useSaveCancelReason() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id?: number; input: CancelReasonInput }) =>
      id ? updateCancelReason(id, input) : createCancelReason(input),
    onSettled: () => void queryClient.invalidateQueries({ queryKey: cancelReasonKeys.all }),
  });
}

export function useAreas(activeOnly: boolean) {
  return useQuery({ queryKey: areaKeys.list(activeOnly), queryFn: () => listAreas(activeOnly) });
}

/** A rename shows on addresses and orders too, so those refetch. */
export function useSaveArea() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id?: number; input: AreaInput }) => (id ? updateArea(id, input) : createArea(input)),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: areaKeys.all });
      void queryClient.invalidateQueries({ queryKey: customerKeys.all });
      void queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}
