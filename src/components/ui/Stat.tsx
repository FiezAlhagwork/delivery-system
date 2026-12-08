import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type StatProps = { label: string; value: ReactNode; strong?: boolean };

/** One figure in a profile's <dl> stats row. */
export function Stat({ label, value, strong = false }: StatProps) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className={cn('font-bold text-foreground tabular-nums', strong ? 'text-2xl' : 'text-lg')}>{value}</dd>
    </div>
  );
}
