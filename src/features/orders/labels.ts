import type { DeliveryMethod, PrintType, StatusHistoryItem } from '@/lib/api/types';
import type { OrderModified } from './keys';

export const DELIVERY_METHOD_LABELS: Record<DeliveryMethod, string> = {
  print: 'فاتورة مطبوعة',
  whatsapp: 'واتساب',
};

export const PRINT_TYPE_LABELS: Record<PrintType, string> = {
  print: 'طباعة',
  pdf: 'PDF',
};

export const HISTORY_EVENT_LABELS: Record<StatusHistoryItem['event'], string> = {
  created: 'أُنشئ الطلب',
  assigned: 'أُسند لكابتن',
  reassigned: 'بُدّل الكابتن',
  unassigned: 'سُحب الكابتن',
  delivered: 'تم التوصيل',
  cancelled: 'أُلغي',
  reopened: 'أُعيد فتحه',
};

export const MODIFIED_LABELS: Record<OrderModified, string> = {
  fee: 'أجرة معدّلة',
  share: 'حصة معدّلة',
  any: 'أي تعديل',
};
