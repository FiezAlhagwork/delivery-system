'use client';

import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import type { ReactElement, ReactNode } from 'react';

type TooltipProps = {
  /** The element the tooltip describes (rendered by Base UI, so it keeps its own props). */
  children: ReactElement;
  content: ReactNode;
  /** Logical side, so it follows the page direction. */
  side?: 'inline-start' | 'inline-end' | 'top' | 'bottom';
  disabled?: boolean;
};

export function Tooltip({ children, content, side = 'top', disabled }: TooltipProps) {
  return (
    <BaseTooltip.Root disabled={disabled}>
      <BaseTooltip.Trigger delay={150} render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={side} sideOffset={10} className="z-50">
          <BaseTooltip.Popup className="rounded-md bg-secondary px-2.5 py-1.5 text-xs font-medium text-secondary-foreground shadow-pop transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0">
            {content}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
