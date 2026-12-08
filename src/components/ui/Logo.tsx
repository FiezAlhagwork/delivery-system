import { cn } from '@/lib/cn';

/**
 * E.GO logo. Same geometry as public/brand/*.svg, colored with currentColor so it follows the tokens.
 * Default brand; a logo returned by GET /settings takes precedence.
 */

const LETTER_E = 'M0 0H58V20H20V40H50V60H20V80H58V100H0Z';

function Arrow() {
  return (
    <>
      <path d="M320 18L392 44L388 52Z" />
      <path d="M314 48L390 46L390 54Z" />
      <path d="M320 82L388 48L392 56Z" />
      <path d="M368 8L432 50L368 92L388 50Z" />
    </>
  );
}

type LogoProps = {
  variant?: 'full' | 'mark';
  /** Color via text-* utilities, e.g. text-primary on dark, text-foreground on light. */
  className?: string;
  /** Accessible name. Pass "" for a decorative logo. */
  title?: string;
};

export function Logo({ variant = 'full', className, title = 'E.GO' }: LogoProps) {
  const isMark = variant === 'mark';

  return (
    <svg
      viewBox={isMark ? '0 0 184 100' : '0 0 432 100'}
      role={title ? 'img' : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
      fill="currentColor"
      stroke="currentColor"
      strokeWidth={0}
      className={cn('h-8 w-auto shrink-0 text-primary', className)}
    >
      <path d={LETTER_E} />
      {isMark ? (
        <g transform="translate(-248 0)">
          <Arrow />
        </g>
      ) : (
        <>
          <rect x="68" y="80" width="20" height="20" />
          <path d="M178.6 24.3A40 40 0 1 0 188 50H150" fill="none" strokeWidth={20} />
          <circle cx="258" cy="50" r="40" fill="none" strokeWidth={20} />
          <Arrow />
        </>
      )}
    </svg>
  );
}
