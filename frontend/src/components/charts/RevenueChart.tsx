import ReactECharts from 'echarts-for-react';
import type { TimeSeriesData } from '../../data/types';
import { CHART_COLORS, formatAxisCHF } from '../../lib/formatters';

interface RevenueChartProps {
  data: TimeSeriesData[];
}

export function RevenueChart({ data }: RevenueChartProps) {
  const option = {
    grid: { top: 16, right: 16, bottom: 40, left: 56 },
    tooltip: {
      trigger: 'axis',
      formatter: (params: Array<{ name: string; value: number }>) => {
        const p = params[0];
        return `${p.name}: CHF ${p.value.toLocaleString('de-CH')}`;
      },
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
      axisLabel: {
        color: '#94A3B8',
        fontSize: 11,
        formatter: (val: number) => formatAxisCHF(val),
      },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: [
      {
        type: 'line',
        data: data.map((d) => d.value),
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { color: CHART_COLORS[0], width: 2.5 },
        itemStyle: { color: CHART_COLORS[0], borderColor: '#FFFFFF', borderWidth: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: CHART_COLORS[0] + '30' },
              { offset: 1, color: CHART_COLORS[0] + '05' },
            ],
          },
        },
      },
    ],
  };

  return <ReactECharts option={option} style={{ height: '100%', width: '100%', minHeight: '160px' }} />;
}
