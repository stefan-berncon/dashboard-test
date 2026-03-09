import ReactECharts from 'echarts-for-react';
import type { StackedTimeSeriesData } from '../../data/types';
import { seriesColorsByTotal, prevYearValue } from '../../lib/formatters';

interface HoursAreaProps {
  data: StackedTimeSeriesData[];
  seriesKeys?: string[];
  showYoy?: boolean;
}

export function HoursArea({ data, seriesKeys, showYoy }: HoursAreaProps) {
  const keys = seriesKeys ?? Object.keys(data[0] ?? {}).filter((k) => k !== 'month');
  const colors = seriesColorsByTotal(keys, data);

  // Monthly totals for the Vorjahr line
  const monthlyTotals = data.map((row) => keys.reduce((sum, key) => sum + (row[key] as number), 0));

  const option = {
    grid: { top: 8, right: 8, bottom: 36, left: 8, containLabel: true },
    tooltip: {
      trigger: 'axis',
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
    series: [
      // Current year: stacked area per project
      ...keys.map((key) => {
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
              type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: color + 'CC' },
                { offset: 1, color: color + '22' },
              ],
            },
          },
        };
      }),
      // Previous year: dashed total line (only when YoY is on)
      ...(showYoy ? [{
        name: 'Vorjahr',
        type: 'line',
        smooth: true,
        symbol: 'none',
        data: monthlyTotals.map((v, i) => prevYearValue(v, i)),
        lineStyle: { color: '#94A3B8', width: 1.5, type: 'dashed' },
        itemStyle: { color: '#94A3B8' },
      }] : []),
    ],
  };

  return <ReactECharts option={option} notMerge style={{ height: '100%', width: '100%', minHeight: '160px' }} />;
}
