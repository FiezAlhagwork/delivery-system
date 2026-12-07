'use client';

import { Ban } from 'lucide-react';
import { useCancelReasons, useSaveCancelReason } from '../hooks';
import { cancelReasonText } from '../schemas';
import { LookupListCard } from './LookupListCard';

/** All reasons, disabled included. Disabling hides a reason from the cancel dialog only. */
export function CancelReasonsCard() {
  const reasons = useCancelReasons(false);
  const save = useSaveCancelReason();

  return (
    <LookupListCard
      query={reasons}
      labelOf={(reason) => reason.text}
      field={cancelReasonText}
      saving={save.isPending}
      onSave={(reason, { text, active }, callbacks) =>
        save.mutate({ id: reason?.id, input: { text, is_active: active } }, callbacks)
      }
      icon={<Ban />}
      texts={{
        title: 'أسباب الإلغاء',
        add: 'إضافة سبب',
        editTitle: 'تعديل سبب الإلغاء',
        addTitle: 'إضافة سبب إلغاء',
        fieldLabel: 'السبب',
        loadError: 'تعذّر تحميل الأسباب',
        empty: 'لا يوجد أسباب بعد',
        saved: 'حُفظ السبب',
        activated: 'فُعّل السبب',
        deactivated: 'عُطّل السبب',
        active: 'فعّال',
        inactive: 'معطّل',
      }}
    />
  );
}
