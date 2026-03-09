export function formatCHF(value: number): string {
  return new Intl.NumberFormat('de-CH', {
    style: 'currency',
    currency: 'CHF',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('de-CH', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
}

export function formatDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}.${month}.${year}`;
}

export function formatAxisCHF(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}k`;
  return String(value);
}

export const CHART_COLORS: string[] = [
  '#4EB987', // largest value
  '#22C55E',
  '#4ADE80',
  '#86EFAC',
  '#BBF7D0',
  '#FDE047',
  '#F59E0B',
  '#EF4444',
  '#DC2626',
  '#92400E', // smallest value
];

/** Returns a map from item name → color, assigning CHART_COLORS in descending value order. */
export function colorByName(items: { name: string; value: number }[], palette = CHART_COLORS): Map<string, string> {
  return new Map(
    [...items]
      .sort((a, b) => b.value - a.value)
      .map((item, i) => [item.name, palette[Math.min(i, palette.length - 1)]])
  );
}

/** Sorts series keys by their total across all data rows, largest first, and returns colors in that order. */
export function seriesColorsByTotal(
  keys: string[],
  data: Array<Record<string, number | string>>
): Map<string, string> {
  return new Map(
    [...keys]
      .sort((a, b) => {
        const totalA = data.reduce((s, row) => s + (row[a] as number), 0);
        const totalB = data.reduce((s, row) => s + (row[b] as number), 0);
        return totalB - totalA;
      })
      .map((key, i) => [key, CHART_COLORS[Math.min(i, CHART_COLORS.length - 1)]])
  );
}

/**
 * Deterministic "previous year" value: applies a 5–20% reduction based on index.
 * Same index always produces the same reduction — no flickering on re-render.
 */
export function prevYearValue(value: number, index: number): number {
  const reduction = 0.05 + ((index * 7 + 3) % 16) / 100;
  return Math.round(value * (1 - reduction));
}

export const DEFAULT_PERIOD = {
  from: new Date(2024, 0, 1),
  to: new Date(2024, 11, 31),
};
