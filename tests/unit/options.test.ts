import { expect, it } from 'vitest';
import { optionsFromLabels } from '@/lib/options';

it('builds select options in key order', () => {
  expect(optionsFromLabels({ a: 'أ', b: 'ب' })).toEqual([
    { value: 'a', label: 'أ' },
    { value: 'b', label: 'ب' },
  ]);
});
