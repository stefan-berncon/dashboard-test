import ReactECharts from 'echarts-for-react';
import type { CategoryData } from '../../data/types';
import { colorByName, formatAxisCHF, CHART_COLORS } from '../../lib/formatters';

interface ProductBarProps {
  data: CategoryData[];
  primaryColor?: string;
}

export function ProductBar({ data, primaryColor }: ProductBarProps) {
  const sorted = [...data].sort((a, b) => a.value - b.value);
  const palette = primaryColor ? [primaryColor, ...CHART_COLORS.slice(1)] : CHART_COLORS;
  const colors = colorByName(data, palette);

  const option = {
    grid: { top: 8, right: 8, bottom: 8, left: 8, containLabel: true },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params: Array<{ name: string; value: number }>) => {
        const p = params[0];
        return `${p.name}<br/>CHF ${p.value.toLocaleString('de-CH')}`;
      },
      appendToBody: true,
      backgroundColor: '#0F1729',
      borderColor: '#0F1729',
      textStyle: { color: '#FFFFFF', fontSize: 12 },
    },
    xAxis: {
      type: 'value',
      axisLabel: {
        color: '#94A3B8',
        fontSize: 10,
        formatter: (val: number) => formatAxisCHF(val),
      },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'category',
      data: sorted.map((d) => d.name),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: '#64748B',
        fontSize: 11,
        formatter: (name: string) => name.length > 18 ? name.slice(0, 16) + '…' : name,
      },
    },
    series: [
      {
        type: 'bar',
        data: sorted.map((d) => ({
          value: d.value,
          itemStyle: { color: colors.get(d.name), borderRadius: [0, 4, 4, 0] },
        })),
        barMaxWidth: 20,
      },
    ],
  };

  return <ReactECharts option={option} style={{ height: '100%', width: '100%', minHeight: '160px' }} />;
}
