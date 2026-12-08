export type CaptainListParams = { q: string; includeInactive: boolean };

export const captainKeys = {
  all: ['captains'] as const,
  list: (params: CaptainListParams) => ['captains', 'list', params] as const,
  detail: (id: number) => ['captains', 'detail', id] as const,
  /** The queue offered when assigning an order (GET /captains/selectable). */
  selectable: () => ['captains', 'selectable'] as const,
};
