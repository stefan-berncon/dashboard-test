import ReactECharts from 'echarts-for-react';
import type { StackedTimeSeriesData } from '../../data/types';
import { seriesColorsByTotal } from '../../lib/formatters';

interface HoursAreaProps {
  data: StackedTimeSeriesData[];
  seriesKeys?: string[];
}

export function HoursArea({ data, seriesKeys }: HoursAreaProps) {
  const keys = seriesKeys ?? Object.keys(data[0] ?? {}).filter((k) => k !== 'month');
  const colors = seriesColorsByTotal(keys, data);

  const option = {
    grid: { top: 8, right: 16, bottom: 64, left: 48 },
    tooltip: {
      trigger: 'axis',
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
      boundaryGap: false,
      axisLine: { lineStyle: { color: '#E8ECF4' } },
      axisTick: { show: false },
      axisLabel: { color: '#94A3B8', fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#94A3B8', fontSize: 10 },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: keys.map((key) => {
      const color = colors.get(key) ?? '#4EB987';
      return {
        name: key.length > 16 ? key.slice(0, 14) + '…' : key,
        type: 'line',
        stack: 'total',
        smooth: true,
        symbol: 'none',
        data: data.map((d) => d[key] as number),
        lineStyle: { color, width: 2 },
        itemStyle: { color },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: color + 'CC' },
              { offset: 1, color: color + '22' },
            ],
          },
        },
      };
    }),
  };

  return <ReactECharts option={option} style={{ height: '100%', width: '100%', minHeight: '160px' }} />;
}
