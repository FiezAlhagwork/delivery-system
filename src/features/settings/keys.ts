export const settingsKeys = {
  all: ['settings'] as const,
  detail: () => ['settings', 'detail'] as const,
  /** Operational settings for both roles (GET /settings/public). */
  public: () => ['settings', 'public'] as const,
};

/** Delivery areas: the address form's picker (active only) and their management (all). */
export const areaKeys = {
  all: ['areas'] as const,
  list: (activeOnly: boolean) => ['areas', { activeOnly }] as const,
};

export const cancelReasonKeys = {
  all: ['cancel-reasons'] as const,
  list: (activeOnly: boolean) => ['cancel-reasons', { activeOnly }] as const,
};
