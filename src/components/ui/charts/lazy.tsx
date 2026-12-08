'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/Card';

/**
 * The charts, loaded on their own: Recharts is large, so the rest of the page (numbers, lists,
 * filters) shows first and each chart fills its placeholder (same height) once loaded.
 * Feature code imports charts from here.
 */
export const BarChart = dynamic(() => import('./BarChart').then((m) => m.BarChart), {
  ssr: false,
  loading: () => <Skeleton className="h-64 w-full" />,
}) as typeof import('./BarChart').BarChart;

export const DonutChart = dynamic(() => import('./DonutChart').then((m) => m.DonutChart), {
  ssr: false,
  loading: () => <Skeleton className="h-56 w-full" />,
}) as typeof import('./DonutChart').DonutChart;
