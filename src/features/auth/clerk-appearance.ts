import type { ClerkProvider } from '@clerk/nextjs';
import type { ComponentProps } from 'react';

type Appearance = NonNullable<ComponentProps<typeof ClerkProvider>['appearance']>;

/**
 * Our theme for the few Clerk surfaces we cannot replace (e.g. the bot-protection
 * "verifying" modal Clerk opens on its own). Tokens only: CSS variables from globals.css.
 */
export const clerkAppearance: Appearance = {
  variables: {
    colorPrimary: 'var(--color-primary)',
    colorPrimaryForeground: 'var(--color-primary-foreground)',
    colorBackground: 'var(--color-surface)',
    colorForeground: 'var(--color-foreground)',
    colorMutedForeground: 'var(--color-muted)',
    colorModalBackdrop: 'var(--color-overlay)',
    colorDanger: 'var(--color-danger)',
    fontFamily: 'var(--font-sans)',
    fontFamilyButtons: 'var(--font-sans)',
    borderRadius: 'var(--radius-lg)',
  },
  options: {
    logoPlacement: 'none',
  },
  elements: {
    modalBackdrop: 'backdrop-blur-sm',
    modalContent: 'font-sans',
    cardBox: 'rounded-xl border border-border shadow-pop',
    headerTitle: 'font-bold text-foreground',
    headerSubtitle: 'text-muted',
  },
  captcha: {
    theme: 'light',
    size: 'flexible',
    language: 'ar',
  },
};
