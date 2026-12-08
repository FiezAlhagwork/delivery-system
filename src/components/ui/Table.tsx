import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

/**
 * Plain table primitives. On wide screens it is a table with a dark head and striped rows.
 * When the table has less than 56rem of room (`@container`), every row becomes a card: each cell is a line "label: value", using the `label`
 * given to TD. A cell without a label (actions) sits at the end of the card.
 */
export function Table({ className, ...props }: ComponentProps<'table'>) {
  return (
    // The outer div is the container: card mode depends on the room the table really has (next
    // to the sidebar), not on the screen width.
    <div className="@container w-full first:[&_th:first-child]:rounded-ss-lg first:[&_th:last-child]:rounded-se-lg first:[&>div]:rounded-t-lg last:[&>div]:rounded-b-lg">
      <div className="@max-4xl:bg-surface-muted @max-4xl:p-3">
        <table
          className={cn(
            'w-full border-collapse text-sm',
            '@max-4xl:block @max-4xl:[&_tbody]:flex @max-4xl:[&_tbody]:flex-col @max-4xl:[&_tbody]:gap-3',
            className,
          )}
          {...props}
        />
      </div>
    </div>
  );
}

export function THead({ className, ...props }: ComponentProps<'thead'>) {
  return (
    <thead
      className={cn('bg-table-head text-table-head-foreground @max-4xl:sr-only', className)}
      {...props}
    />
  );
}

export function TBody({ className, ...props }: ComponentProps<'tbody'>) {
  return <tbody className={cn('@4xl:divide-y @4xl:divide-border', className)} {...props} />;
}

export function TR({ className, ...props }: ComponentProps<'tr'>) {
  return (
    <tr
      className={cn(
        'transition-colors @4xl:even:bg-table-stripe @4xl:hover:bg-table-hover',
        '@max-4xl:flex @max-4xl:flex-col @max-4xl:rounded-lg @max-4xl:border @max-4xl:border-border @max-4xl:bg-surface @max-4xl:shadow-card',
        className,
      )}
      {...props}
    />
  );
}

export function TH({ className, ...props }: ComponentProps<'th'>) {
  return (
    <th
      className={cn('px-4 py-3 text-start text-xs font-semibold whitespace-nowrap', className)}
      {...props}
    />
  );
}

type TDProps = ComponentProps<'td'> & {
  /** The column title, shown before the value when the row is a card (small screens). */
  label?: string;
};

export function TD({ label, className, ...props }: TDProps) {
  return (
    <td
      data-label={label}
      className={cn(
        'px-4 py-3 text-start align-middle text-foreground',
        '@max-4xl:flex @max-4xl:items-center @max-4xl:justify-between @max-4xl:gap-4 @max-4xl:py-2 @max-4xl:text-end',
        '@max-4xl:border-b @max-4xl:border-border @max-4xl:last:border-b-0',
        label
          ? '@max-4xl:before:shrink-0 @max-4xl:before:text-xs @max-4xl:before:font-semibold @max-4xl:before:text-muted @max-4xl:before:content-[attr(data-label)]'
          : '@max-4xl:justify-end',
        className,
      )}
      {...props}
    />
  );
}

/** Totals row(s) under the body. In card mode it is one more card, after the rows. */
export function TFoot({ className, ...props }: ComponentProps<'tfoot'>) {
  return (
    <tfoot
      className={cn(
        'font-bold @4xl:border-t-2 @4xl:border-border @4xl:bg-surface-muted',
        '@max-4xl:mt-3 @max-4xl:block',
        className,
      )}
      {...props}
    />
  );
}
