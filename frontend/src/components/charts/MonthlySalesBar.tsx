import ReactECharts from 'echarts-for-react';
import type { StackedTimeSeriesData } from '../../data/types';
import { seriesColorsByTotal, formatAxisCHF } from '../../lib/formatters';

interface MonthlySalesBarProps {
  data: StackedTimeSeriesData[];
  seriesKeys?: string[];
}

export function MonthlySalesBar({ data, seriesKeys }: MonthlySalesBarProps) {
  const keys = seriesKeys ?? Object.keys(data[0] ?? {}).filter((k) => k !== 'month');
  const colors = seriesColorsByTotal(keys, data);

  const option = {
    grid: { top: 8, right: 16, bottom: 64, left: 56 },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: '#0F1729',
      borderColor: '#0F1729',
      textStyle: { color: '#FFFFFF', fontSize: 12 },
    },
    legend: {
      bottom: 0,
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
      axisLabel: {
        color: '#94A3B8',
        fontSize: 10,
        formatter: (val: number) => formatAxisCHF(val),
      },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: keys.map((key) => ({
      name: key.length > 16 ? key.slice(0, 14) + '…' : key,
      type: 'bar',
      stack: 'total',
      data: data.map((d) => d[key] as number),
      itemStyle: { color: colors.get(key) },
      barMaxWidth: 28,
    })),
  };

  return <ReactECharts option={option} style={{ height: '100%', width: '100%', minHeight: '160px' }} />;
}
