export const accountingKeys = {
  all: ['accounting'] as const,
  list: () => ['accounting', 'list'] as const,
  detail: (captainId: number) => ['accounting', 'detail', captainId] as const,
};
