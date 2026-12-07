'use client';

import { Menu as BaseMenu } from '@base-ui/react/menu';
import type { ReactElement, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type MenuItem = {
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
  tone?: 'default' | 'danger';
};

type MenuProps = {
  /** The trigger element (rendered by Base UI, so it gets the right aria props). */
  trigger: ReactElement;
  /** Optional non-interactive header (e.g. the signed-in email). */
  header?: ReactNode;
  items: MenuItem[];
  align?: 'start' | 'end';
  side?: 'top' | 'bottom';
  /** Extra classes for the popup (e.g. a width). */
  popupClassName?: string;
};

export function Menu({ trigger, header, items, align = 'end', side = 'bottom', popupClassName }: MenuProps) {
  return (
    <BaseMenu.Root>
      <BaseMenu.Trigger render={trigger} />
      <BaseMenu.Portal>
        <BaseMenu.Positioner sideOffset={8} side={side} align={align} className="z-50">
          <BaseMenu.Popup
            className={cn(
              'min-w-56 rounded-lg border border-border bg-surface p-1 shadow-pop outline-none',
              popupClassName,
            )}
          >
            {header ? <div className="border-b border-border px-3 py-2">{header}</div> : null}
            {items.map((item) => (
              <BaseMenu.Item
                key={item.label}
                onClick={item.onSelect}
                className={cn(
                  'flex cursor-default items-center gap-2 rounded-md px-3 py-2 text-sm outline-none select-none data-[highlighted]:bg-surface-muted [&_svg]:size-4',
                  item.tone === 'danger' ? 'text-danger' : 'text-foreground',
                )}
              >
                {item.icon}
                {item.label}
              </BaseMenu.Item>
            ))}
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}
