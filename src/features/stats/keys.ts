/** `from` / `to` are work days. None: the server's default (the last 30 work days). */
export type StatsParams = { from: string | null; to: string | null };

export const statsKeys = {
  all: ['stats'] as const,
  period: (params: StatsParams) => ['stats', params] as const,
};
