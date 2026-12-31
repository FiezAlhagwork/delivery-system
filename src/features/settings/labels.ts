import type { DiscountMode, OfficeShareMode } from '@/lib/api/types';

export const OFFICE_SHARE_MODE_LABELS: Record<OfficeShareMode, string> = {
  fixed: 'مبلغ ثابت',
  percent: 'نسبة من المطلوب',
};

export const DISCOUNT_MODE_LABELS: Record<DiscountMode, string> = {
  none: 'بلا خصم',
  fixed: 'مبلغ ثابت',
  percent: 'نسبة من الأجرة',
};
