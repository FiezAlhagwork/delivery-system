'use client';

import { MapPinned } from 'lucide-react';
import { useAreas, useSaveArea } from '../hooks';
import { areaName } from '../schemas';
import { LookupListCard } from './LookupListCard';

/** All areas, disabled included. Disabling hides an area from the address form only. */
export function AreasCard() {
  const areas = useAreas(false);
  const save = useSaveArea();

  return (
    <LookupListCard
      query={areas}
      labelOf={(area) => area.name}
      field={areaName}
      saving={save.isPending}
      onSave={(area, { text, active }, callbacks) =>
        save.mutate({ id: area?.id, input: { name: text, is_active: active } }, callbacks)
      }
      icon={<MapPinned />}
      texts={{
        title: 'المناطق',
        add: 'إضافة منطقة',
        editTitle: 'تعديل المنطقة',
        addTitle: 'إضافة منطقة',
        fieldLabel: 'اسم المنطقة',
        loadError: 'تعذّر تحميل المناطق',
        empty: 'لا يوجد مناطق بعد',
        saved: 'حُفظت المنطقة',
        activated: 'فُعّلت المنطقة',
        deactivated: 'أُوقفت المنطقة',
        active: 'فعّالة',
        inactive: 'موقوفة',
      }}
    />
  );
}
