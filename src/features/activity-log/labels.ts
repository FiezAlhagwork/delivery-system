import type { ActivityEvent, EntityType } from '@/lib/api/types';

/**
 * Arabic names for the contract's fixed enums (display labels, not messages).
 * Changed field names come labelled from the server (`ActivityLog.changes`).
 */
export const ENTITY_LABELS: Record<EntityType, string> = {
  order: 'طلب',
  customer: 'زبون',
  address: 'عنوان',
  captain: 'كابتن',
  absence: 'غياب',
  payment: 'دفعة',
  settings: 'الإعدادات',
  cancel_reason: 'سبب إلغاء',
  area: 'منطقة',
  user: 'مستخدم',
};

export const EVENT_LABELS: Record<ActivityEvent, string> = {
  created: 'إضافة',
  updated: 'تعديل',
  assigned: 'إسناد',
  reassigned: 'تبديل الكابتن',
  unassigned: 'سحب الكابتن',
  delivered: 'توصيل',
  cancelled: 'إلغاء',
  reopened: 'إعادة فتح',
  share_updated: 'تعديل حصة المكتب',
  printed: 'طباعة',
  payment_created: 'تسجيل دفعة',
  payment_cancelled: 'إلغاء دفعة',
  absent: 'تسجيل غياب',
  present: 'تسجيل حضور',
  deactivated: 'إيقاف',
  activated: 'تفعيل',
};

/** "إضافة سبب إلغاء", "تعديل الإعدادات", "تسجيل غياب" (the entity is dropped when the event already names it). */
export function describeLog(event: ActivityEvent, entity: EntityType): string {
  const action = EVENT_LABELS[event];
  const target = ENTITY_LABELS[entity];
  return action.includes(target) ? action : `${action} ${target}`;
}
