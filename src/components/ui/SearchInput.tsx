'use client';

import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Input } from './Input';

const DELAY_MS = 300;

type SearchInputProps = {
  /** The applied value (usually from the URL). */
  value: string;
  /** Called once typing pauses. */
  onSearch: (value: string) => void;
  placeholder?: string;
  className?: string;
};

/**
 * Search box that reports its value after a short pause, with a clear button.
 * The pause is timed in the change handler (no effect), so only what the user typed triggers a search.
 */
export function SearchInput({ value, onSearch, placeholder = 'بحث', className }: SearchInputProps) {
  const [text, setText] = useState(value);
  const timer = useRef<number | undefined>(undefined);

  // A pending search must not fire after the field is gone.
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const change = (next: string) => {
    setText(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const trimmed = next.trim();
      if (trimmed !== value) onSearch(trimmed);
    }, DELAY_MS);
  };

  const clear = () => {
    window.clearTimeout(timer.current);
    setText('');
    if (value !== '') onSearch('');
  };

  return (
    <Input
      type="text"
      inputMode="search"
      value={text}
      onChange={(e) => change(e.target.value)}
      placeholder={placeholder}
      startIcon={<Search />}
      className={className}
      endSlot={
        text ? (
          <button
            type="button"
            aria-label="مسح البحث"
            onClick={clear}
            className="flex h-full items-center px-3 text-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        ) : null
      }
    />
  );
}
