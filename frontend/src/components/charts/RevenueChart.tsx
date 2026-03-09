import ReactECharts from 'echarts-for-react';
import type { TimeSeriesData } from '../../data/types';
import { CHART_COLORS, formatAxisCHF, prevYearValue } from '../../lib/formatters';

interface RevenueChartProps {
  data: TimeSeriesData[];
  primaryColor?: string;
  showYoy?: boolean;
}

export function RevenueChart({ data, primaryColor, showYoy }: RevenueChartProps) {
  const color = primaryColor ?? CHART_COLORS[0];

  const option = {
    grid: { top: 16, right: 8, bottom: showYoy ? 40 : 16, left: 8, containLabel: true },
    legend: showYoy
      ? { data: ['Aktuelles Jahr', 'Vorjahr'], bottom: 4, textStyle: { color: '#64748B', fontSize: 10 }, itemWidth: 14, itemHeight: 2 }
      : { show: false },
    tooltip: {
      trigger: 'axis',
      formatter: (params: Array<{ seriesName: string; name: string; value: number }>) =>
        params.map((p) => `${p.seriesName} ${p.name}: CHF ${p.value.toLocaleString('de-CH')}`).join('<br/>'),
      appendToBody: true,
      backgroundColor: '#0F1729',
      borderColor: '#0F1729',
      textStyle: { color: '#FFFFFF', fontSize: 12 },
    },
    xAxis: {
      type: 'category',
      data: data.map((d) => d.month),
      axisLine: { lineStyle: { color: '#E8ECF4' } },
      axisTick: { show: false },
      axisLabel: { color: '#94A3B8', fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#94A3B8', fontSize: 11, formatter: (val: number) => formatAxisCHF(val) },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: [
      {
        name: 'Aktuelles Jahr',
        type: 'line',
        data: data.map((d) => d.value),
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { color, width: 2.5 },
        itemStyle: { color, borderColor: '#FFFFFF', borderWidth: 2 },
        areaStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: color + '30' },
              { offset: 1, color: color + '05' },
            ],
          },
        },
      },
      ...(showYoy ? [{
        name: 'Vorjahr',
        type: 'line',
        data: data.map((d, i) => prevYearValue(d.value, i)),
        smooth: true,
        symbol: 'circle',
        symbolSize: 4,
        lineStyle: { color, width: 1.5, type: 'dashed', opacity: 0.45 },
        itemStyle: { color, opacity: 0.45 },
        areaStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: color + '18' },
              { offset: 1, color: color + '00' },
            ],
          },
        },
      }] : []),
    ],
  };

  return <ReactECharts option={option} notMerge style={{ height: '100%', width: '100%', minHeight: '160px' }} />;
}
