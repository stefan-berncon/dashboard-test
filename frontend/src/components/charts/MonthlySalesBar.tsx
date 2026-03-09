import ReactECharts from 'echarts-for-react';
import type { StackedTimeSeriesData } from '../../data/types';
import { seriesColorsByTotal, formatAxisCHF, prevYearValue } from '../../lib/formatters';

interface MonthlySalesBarProps {
  data: StackedTimeSeriesData[];
  seriesKeys?: string[];
  showYoy?: boolean;
}

export function MonthlySalesBar({ data, seriesKeys, showYoy }: MonthlySalesBarProps) {
  const keys = seriesKeys ?? Object.keys(data[0] ?? {}).filter((k) => k !== 'month');
  const colors = seriesColorsByTotal(keys, data);

  // Monthly totals for the Vorjahr bar
  const monthlyTotals = data.map((row) => keys.reduce((sum, key) => sum + (row[key] as number), 0));

  const option = {
    grid: { top: 8, right: 8, bottom: 36, left: 8, containLabel: true },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      appendToBody: true,
      backgroundColor: '#0F1729',
      borderColor: '#0F1729',
      textStyle: { color: '#FFFFFF', fontSize: 12 },
    },
    legend: {
      bottom: 4,
      textStyle: { color: '#64748B', fontSize: 10 },
      itemWidth: 10,
      itemHeight: 10,
    },
    xAxis: {
      type: 'category',
      data: data.map((d) => d.month),
      axisLine: { lineStyle: { color: '#E8ECF4' } },
      axisTick: { show: false },
      axisLabel: { color: '#94A3B8', fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#94A3B8', fontSize: 10, formatter: (val: number) => formatAxisCHF(val) },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: [
      // Current year: stacked bars per customer
      ...keys.map((key) => ({
        name: key.length > 16 ? key.slice(0, 14) + '…' : key,
        type: 'bar',
        stack: 'current',
        data: data.map((d) => d[key] as number),
        itemStyle: { color: colors.get(key) },
        barMaxWidth: showYoy ? 22 : 28,
      })),
      // Previous year: single total bar (only when YoY is on)
      ...(showYoy ? [{
        name: 'Vorjahr',
        type: 'bar',
        // No stack — renders as a separate grouped bar
        data: monthlyTotals.map((v, i) => prevYearValue(v, i)),
        itemStyle: { color: '#94A3B8', opacity: 0.35, borderRadius: [3, 3, 0, 0] },
        barMaxWidth: 22,
      }] : []),
    ],
  };

  return <ReactECharts option={option} notMerge style={{ height: '100%', width: '100%', minHeight: '160px' }} />;
}
