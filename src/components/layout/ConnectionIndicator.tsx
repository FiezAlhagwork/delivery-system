import { Wifi, WifiOff } from 'lucide-react';
import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/lib/cn';

export type ConnectionStatus = 'connected' | 'connecting' | 'disconnected';

/** Real-time socket state. The office must never trust a silent dead socket. */
export function ConnectionIndicator({ status }: { status: ConnectionStatus }) {
  if (status === 'connected') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-success" title="متصل">
        <Wifi className="size-4" />
        <span className="sr-only">متصل</span>
      </span>
    );
  }

  return (
    <span
      role="status"
      className={cn(
        'inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold',
        status === 'disconnected' ? 'bg-danger-soft text-danger' : 'bg-surface-muted text-muted',
      )}
    >
      {status === 'disconnected' ? <WifiOff className="size-4" /> : <Spinner className="size-3.5" />}
      {status === 'disconnected' ? 'غير متصل، قد لا تظهر الطلبات الجديدة فوراً' : 'جارٍ الاتصال…'}
    </span>
  );
}
