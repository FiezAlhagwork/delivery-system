'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatMoney } from '@/lib/format';
import { IconButton } from './Button';

type PaginationProps = {
  page: number;
  lastPage: number;
  /** From `meta.per_page` and `meta.total`, for "عرض 1–25 من 120". */
  perPage?: number;
  total?: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
  className?: string;
};

type PageMeta = { current_page: number; last_page: number; per_page?: number; total?: number };

/** The footer of a paginated list card, fed straight from the response `meta`. */
export function ListPagination({
  meta,
  onPageChange,
  disabled,
}: {
  meta: PageMeta;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}) {
  return (
    <Pagination
      className="border-t border-border"
      page={meta.current_page}
      lastPage={meta.last_page}
      perPage={meta.per_page}
      total={meta.total}
      disabled={disabled}
      onPageChange={onPageChange}
    />
  );
}

/** 1 … 4 5 6 … 12: first, last, and the pages around the current one. */
function pageItems(page: number, lastPage: number): (number | 'gap')[] {
  const pages = new Set([1, lastPage, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= lastPage).sort((a, b) => a - b);
  const items: (number | 'gap')[] = [];
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined && p - prev === 2) items.push(prev + 1);
    else if (prev !== undefined && p - prev > 2) items.push('gap');
    items.push(p);
  });
  return items;
}

/** Page-based pagination (`meta.current_page` / `meta.last_page`). The page itself lives in the URL. */
export function Pagination({ page, lastPage, perPage, total, onPageChange, disabled, className }: PaginationProps) {
  const last = Math.max(lastPage, 1);
  if (last <= 1 && total === undefined) return null;

  const from = perPage && total ? (page - 1) * perPage + 1 : null;
  const to = perPage && total ? Math.min(page * perPage, total) : null;

  return (
    <nav
      aria-label="التنقل بين الصفحات"
      className={cn('flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm', className)}
    >
      <p className="text-muted">
        {from !== null && to !== null && total !== undefined ? (
          <>
            عرض{' '}
            <span className="font-semibold text-foreground tabular-nums">
              {from}–{to}
            </span>{' '}
            من <span className="font-semibold text-foreground tabular-nums">{formatMoney(total)}</span>
          </>
        ) : total !== undefined ? (
          <>
            <span className="font-semibold text-foreground tabular-nums">{formatMoney(total)}</span> نتيجة
          </>
        ) : null}
      </p>

      {last > 1 ? (
        <div className="flex items-center gap-1">
          <IconButton
            label="الصفحة السابقة"
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page - 1)}
            disabled={disabled || page <= 1}
          >
            <ChevronRight className="size-4 ltr:rotate-180" />
          </IconButton>

          <span className="px-2 text-muted tabular-nums sm:hidden">
            {page} / {last}
          </span>

          <ol className="hidden items-center gap-1 sm:flex">
            {pageItems(page, last).map((item, i) =>
              item === 'gap' ? (
                <li key={`gap-${i}`} className="px-1 text-muted" aria-hidden>
                  …
                </li>
              ) : (
                <li key={item}>
                  <button
                    type="button"
                    onClick={() => onPageChange(item)}
                    disabled={disabled}
                    aria-current={item === page ? 'page' : undefined}
                    className={cn(
                      'flex size-8 items-center justify-center rounded-md text-sm font-semibold tabular-nums transition-colors disabled:opacity-50',
                      item === page
                        ? 'bg-primary text-primary-foreground'
                        : 'text-foreground hover:bg-surface-muted',
                    )}
                  >
                    {item}
                  </button>
                </li>
              ),
            )}
          </ol>

          <IconButton
            label="الصفحة التالية"
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page + 1)}
            disabled={disabled || page >= last}
          >
            <ChevronLeft className="size-4 ltr:rotate-180" />
          </IconButton>
        </div>
      ) : null}
    </nav>
  );
}
