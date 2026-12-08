'use client';

import { useQuery } from '@tanstack/react-query';
import { useRealtimeStatus } from '@/lib/realtime/RealtimeProvider';
import { dashboardKey } from '@/lib/shared-keys';
import { getDashboard } from './services';

/**
 * The dashboard is kept fresh by real-time events. While the socket is down it falls back to a
 * GET /dashboard every 30 s (openapi.yaml › x-realtime.fallback).
 */
export function useDashboard() {
  const connection = useRealtimeStatus();
  return useQuery({
    queryKey: dashboardKey,
    queryFn: getDashboard,
    staleTime: 0,
    refetchInterval: connection === 'connected' ? false : 30_000,
  });
}
