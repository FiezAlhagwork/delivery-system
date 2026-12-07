import { RefreshCw, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';

/** 409 STALE_ORDER: someone else changed the order. The form keeps what the user typed. */
export function StaleBanner({ by, onReload }: { by: string | null; onReload: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-alert-waiting bg-alert-waiting-soft px-3 py-2.5 text-sm text-foreground">
      <span className="flex items-center gap-2">
        <TriangleAlert className="size-4 shrink-0 text-alert-waiting" aria-hidden />
        عُدّل الطلب من جهاز آخر{by ? ` (${by})` : ''}. احفظ مرة ثانية لتعتمد تعديلك، أو حدّث لترى النسخة الجديدة.
      </span>
      <Button variant="outline" size="sm" onClick={onReload}>
        <RefreshCw className="size-4" aria-hidden />
        تحديث
      </Button>
    </div>
  );
}

/** The name in `context.updated_by` of a STALE_ORDER error, if any. */
export function staleBy(context: Record<string, unknown>): string | null {
  const by = context.updated_by;
  if (by && typeof by === 'object' && 'name' in by && typeof by.name === 'string') return by.name;
  return null;
}
