'use client';

import { Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDebouncedValue } from '@/lib/use-debounced-value';
import { Input } from './Input';

type SearchInputProps = {
  /** The applied value (usually from the URL). */
  value: string;
  /** Called once typing pauses. */
  onSearch: (value: string) => void;
  placeholder?: string;
  className?: string;
};

/** Search box that reports its value after a short pause, with a clear button. */
export function SearchInput({ value, onSearch, placeholder = 'بحث', className }: SearchInputProps) {
  const [text, setText] = useState(value);
  const debounced = useDebouncedValue(text.trim());

  useEffect(() => {
    if (debounced !== value) onSearch(debounced);
    // Only react to what the user typed, not to the applied value changing underneath.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  return (
    <Input
      type="text"
      inputMode="search"
      value={text}
      onChange={(e) => setText(e.target.value)}
      placeholder={placeholder}
      startIcon={<Search />}
      className={className}
      endSlot={
        text ? (
          <button
            type="button"
            aria-label="مسح البحث"
            onClick={() => setText('')}
            className="flex h-full items-center px-3 text-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        ) : null
      }
    />
  );
}
