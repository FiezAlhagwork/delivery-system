import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ORDER_STATUS_LABELS, StatusBadge } from '@/components/ui/StatusBadge';

describe('StatusBadge', () => {
  it.each([
    ['NEW', 'جديد'],
    ['CAPTAIN_WITH', 'مع الكابتن'],
    ['DELIVERED', 'تم التسليم'],
    ['CANCELLED', 'ملغى'],
  ] as const)('order %s shows «%s» with its own token', (status, label) => {
    render(<StatusBadge status={status} />);
    const badge = screen.getByText(label);
    expect(badge.className).toMatch(/text-status-/);
  });

  it.each([
    ['available', 'متاح'],
    ['busy', 'مشغول'],
    ['full', 'ممتلئ'],
    ['absent', 'غائب'],
    ['inactive', 'موقوف'],
  ] as const)('captain %s shows «%s»', (captain, label) => {
    render(<StatusBadge captain={captain} />);
    expect(screen.getByText(label).className).toMatch(/text-captain-/);
  });

  it('colors waiting orange and late red through the alert tokens', () => {
    render(
      <>
        <StatusBadge alert="waiting" />
        <StatusBadge alert="late" />
      </>,
    );
    expect(screen.getByText('بالانتظار').className).toContain('text-alert-waiting');
    expect(screen.getByText('متأخر').className).toContain('text-alert-late');
  });

  it('shares its labels with the filters', () => {
    expect(ORDER_STATUS_LABELS.CAPTAIN_WITH).toBe('مع الكابتن');
  });
});
