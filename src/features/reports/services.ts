import { isAxiosError } from 'axios';
import { api } from '@/lib/api/client';
import type { AbsencesReport, CancellationsReport, OrdersReport, PaymentsReport } from '@/lib/api/types';
import type { ReportParams, ReportType } from './keys';

type Item<T> = { data: T };

/** Cancellations are by reason only, so they never take `captain_id`. */
const query = (params: ReportParams, withCaptain = true) => ({
  from: params.from ?? undefined,
  to: params.to ?? undefined,
  captain_id: withCaptain ? (params.captainId ?? undefined) : undefined,
});

export async function getOrdersReport(params: ReportParams) {
  const { data } = await api.get<Item<OrdersReport>>('/reports/orders', { params: query(params) });
  return data.data;
}

export async function getCancellationsReport(params: ReportParams) {
  const { data } = await api.get<Item<CancellationsReport>>('/reports/cancellations', {
    params: query(params, false),
  });
  return data.data;
}

export async function getAbsencesReport(params: ReportParams) {
  const { data } = await api.get<Item<AbsencesReport>>('/reports/absences', { params: query(params) });
  return data.data;
}

export async function getPaymentsReport(params: ReportParams) {
  const { data } = await api.get<Item<PaymentsReport>>('/reports/payments', { params: query(params) });
  return data.data;
}

/** `filename="..."` or `filename*=UTF-8''...` from Content-Disposition. */
const filenameFrom = (header: unknown) => {
  if (typeof header !== 'string') return null;
  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(header)?.[1];
  if (encoded) return decodeURIComponent(encoded);
  return /filename="?([^";]+)"?/i.exec(header)?.[1] ?? null;
};

/**
 * The server's .xlsx with the same filters, through the same axios instance (it carries the token).
 * Error bodies arrive as a Blob too, so they are parsed back to JSON for the usual error handler.
 */
export async function exportReport(type: ReportType, params: ReportParams) {
  try {
    const response = await api.get<Blob>(`/reports/${type}/export`, {
      params: query(params, type !== 'cancellations'),
      responseType: 'blob',
    });
    return {
      blob: response.data,
      filename: filenameFrom(response.headers['content-disposition']) ?? `report-${type}.xlsx`,
    };
  } catch (error) {
    if (isAxiosError(error) && error.response?.data instanceof Blob) {
      try {
        error.response.data = JSON.parse(await error.response.data.text());
      } catch {
        error.response.data = {};
      }
    }
    throw error;
  }
}
