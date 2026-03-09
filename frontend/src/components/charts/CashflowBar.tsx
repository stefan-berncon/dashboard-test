import ReactECharts from 'echarts-for-react';
import type { StackedTimeSeriesData } from '../../data/types';
import { formatAxisCHF } from '../../lib/formatters';

interface CashflowBarProps {
  data: StackedTimeSeriesData[];
}

export function CashflowBar({ data }: CashflowBarProps) {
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
      textStyle: { color: '#64748B', fontSize: 11 },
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
    series: [
      {
        name: 'Einnahmen',
        type: 'bar',
        data: data.map((d) => d['Einnahmen'] as number),
        itemStyle: { color: '#2DD4A8', borderRadius: [3, 3, 0, 0] },
        barMaxWidth: 20,
      },
      {
        name: 'Ausgaben',
        type: 'bar',
        data: data.map((d) => d['Ausgaben'] as number),
        itemStyle: { color: '#EF4444', borderRadius: [3, 3, 0, 0] },
        barMaxWidth: 20,
      },
    ],
  };

  return <ReactECharts option={option} style={{ height: '100%', width: '100%', minHeight: '160px' }} />;
}
