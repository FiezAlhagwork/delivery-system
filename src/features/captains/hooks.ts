'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CaptainInput } from '@/lib/api/types';
import { dashboardKey } from '@/lib/shared-keys';
import { captainKeys, type CaptainListParams } from './keys';
import {
  activateCaptain,
  createCaptain,
  deactivateCaptain,
  getCaptain,
  listCaptains,
  listSelectableCaptains,
  markAbsent,
  markPresent,
  updateCaptain,
} from './services';

export function useCaptains(params: CaptainListParams) {
  return useQuery({
    queryKey: captainKeys.list(params),
    queryFn: () => listCaptains(params),
    placeholderData: keepPreviousData,
  });
}

/** Always fresh: the queue changes with every assignment, here or on another device. */
export function useSelectableCaptains(enabled = true) {
  return useQuery({
    queryKey: captainKeys.selectable(),
    queryFn: listSelectableCaptains,
    enabled,
    staleTime: 0,
  });
}

export function useCaptain(id: number) {
  return useQuery({ queryKey: captainKeys.detail(id), queryFn: () => getCaptain(id) });
}

/** Captain changes move the board and the dashboard; a 409 also means our copy is stale. */
function useInvalidateCaptains() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: captainKeys.all });
    void queryClient.invalidateQueries({ queryKey: dashboardKey });
  };
}

export function useSaveCaptain() {
  const invalidate = useInvalidateCaptains();
  return useMutation({
    mutationFn: ({ id, input }: { id?: number; input: CaptainInput }) =>
      id ? updateCaptain(id, input) : createCaptain(input),
    onSuccess: invalidate,
  });
}

export function useMarkAbsent() {
  const invalidate = useInvalidateCaptains();
  return useMutation({
    mutationFn: ({ id, note }: { id: number; note: string | null }) => markAbsent(id, note),
    onSettled: invalidate,
  });
}

export function useMarkPresent() {
  const invalidate = useInvalidateCaptains();
  return useMutation({ mutationFn: markPresent, onSettled: invalidate });
}

export function useSetCaptainActive() {
  const invalidate = useInvalidateCaptains();
  return useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      active ? activateCaptain(id) : deactivateCaptain(id),
    onSettled: invalidate,
  });
}
