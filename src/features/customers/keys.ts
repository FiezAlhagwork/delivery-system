export type CustomerListParams = { q: string; page: number };

export const customerKeys = {
  all: ['customers'] as const,
  list: (params: CustomerListParams) => ['customers', 'list', params] as const,
  /** New-order lookup by mobile (normalized). */
  lookup: (mobile: string) => ['customers', 'lookup', mobile] as const,
  detail: (id: number, includeHidden: boolean) => ['customers', 'detail', id, { includeHidden }] as const,
};
