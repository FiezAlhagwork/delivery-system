'use client';

import { Eye, EyeOff, Lock } from 'lucide-react';
import { useState, type ComponentProps } from 'react';
import { Input } from './Input';

export function PasswordInput(props: Omit<ComponentProps<typeof Input>, 'type' | 'startIcon' | 'endSlot'>) {
  const [visible, setVisible] = useState(false);
  return (
    <Input
      type={visible ? 'text' : 'password'}
      dir="ltr"
      spellCheck={false}
      autoCapitalize="none"
      startIcon={<Lock />}
      endSlot={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'إخفاء كلمة السر' : 'إظهار كلمة السر'}
          aria-pressed={visible}
          className="flex h-full w-11 items-center justify-center rounded-e-lg text-muted transition-colors hover:text-foreground focus-visible:outline-offset-[-2px]"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      }
      {...props}
    />
  );
}
