'use client';

import { MessageCircle, Printer } from 'lucide-react';
import { Segmented } from '@/components/ui/Segmented';
import type { DeliveryMethod } from '@/lib/api/types';
import { DELIVERY_METHOD_LABELS } from '../labels';

/** null = let the server choose (print for an available captain, WhatsApp for a busy one). */
export function DeliveryMethodField({
  value,
  onChange,
}: {
  value: DeliveryMethod | null;
  onChange: (value: DeliveryMethod) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-semibold text-foreground">طريقة تسليم الفاتورة للكابتن</span>
      <Segmented
        aria-label="طريقة تسليم الفاتورة"
        value={value}
        onChange={onChange}
        options={[
          { value: 'print', label: DELIVERY_METHOD_LABELS.print, icon: <Printer /> },
          { value: 'whatsapp', label: DELIVERY_METHOD_LABELS.whatsapp, icon: <MessageCircle /> },
        ]}
      />
      {value === null ? (
        <span className="text-xs text-muted">إذا ما اخترت: مطبوعة للكابتن المتاح، وواتساب للمشغول.</span>
      ) : null}
    </div>
  );
}
