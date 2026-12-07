'use client';

import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { toastActionError } from '@/lib/api/form-errors';
import { reportKeys, type ReportParams, type ReportType } from './keys';
import {
  exportReport,
  getAbsencesReport,
  getCancellationsReport,
  getOrdersReport,
  getPaymentsReport,
} from './services';

/**
 * Reports are computed on every request (no server cache), so they are never treated as fresh.
 * Only the open report is enabled.
 */
const options = { placeholderData: keepPreviousData, staleTime: 0 } as const;

export function useOrdersReport(params: ReportParams, enabled: boolean) {
  return useQuery({ queryKey: reportKeys.report('orders', params), queryFn: () => getOrdersReport(params), ...options, enabled });
}

export function useCancellationsReport(params: ReportParams, enabled: boolean) {
  return useQuery({
    queryKey: reportKeys.report('cancellations', { ...params, captainId: null }),
    queryFn: () => getCancellationsReport(params),
    ...options,
    enabled,
  });
}

export function useAbsencesReport(params: ReportParams, enabled: boolean) {
  return useQuery({
    queryKey: reportKeys.report('absences', params),
    queryFn: () => getAbsencesReport(params),
    ...options,
    enabled,
  });
}

export function usePaymentsReport(params: ReportParams, enabled: boolean) {
  return useQuery({
    queryKey: reportKeys.report('payments', params),
    queryFn: () => getPaymentsReport(params),
    ...options,
    enabled,
  });
}

/** Downloads the server's Excel file (a blob, since a plain link would not carry the token). */
export function useExportReport() {
  return useMutation({
    mutationFn: ({ type, params }: { type: ReportType; params: ReportParams }) => exportReport(type, params),
    onSuccess: ({ blob, filename }) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    onError: (error) => void toastActionError(error),
  });
}
