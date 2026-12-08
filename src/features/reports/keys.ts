export const REPORT_TYPES = ['orders', 'cancellations', 'absences', 'payments'] as const;
export type ReportType = (typeof REPORT_TYPES)[number];

/** `from` / `to` are work days (YYYY-MM-DD). None means the whole history. */
export type ReportParams = { from: string | null; to: string | null; captainId: number | null };

export const reportKeys = {
  all: ['reports'] as const,
  report: (type: ReportType, params: ReportParams) => ['reports', type, params] as const,
};
