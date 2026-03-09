import type { CategoryData } from '../../data/types';
import { CHART_COLORS } from '../../lib/formatters';
import { DonutChart } from './DonutChart';

interface CustomerDonutProps {
  data: CategoryData[];
  primaryColor?: string;
}

export function CustomerDonut({ data, primaryColor }: CustomerDonutProps) {
  const palette = primaryColor
    ? [primaryColor, ...CHART_COLORS.slice(1)]
    : CHART_COLORS;
  return <DonutChart data={data} palette={palette} />;
}
