/**
 * Chart series colors (the chart-1..6 tokens). No Recharts here, so a legend can use these without
 * pulling the chart library into the page.
 */
const SERIES = 6;
// Full class names, so Tailwind sees them.
const DOT_CLASSES = ['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5', 'bg-chart-6'];

/** Slice `index` uses chart-1..6, repeating. */
export const sliceColor = (index: number) => `var(--color-chart-${(index % SERIES) + 1})`;

/** Background class matching slice `index`, for a legend next to the chart. */
export const sliceDotClass = (index: number) => DOT_CLASSES[index % SERIES];
