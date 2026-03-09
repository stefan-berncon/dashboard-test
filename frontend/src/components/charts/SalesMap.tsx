import ReactECharts from 'echarts-for-react';
import type { GeoData } from '../../data/types';
import { colorByName, formatAxisCHF } from '../../lib/formatters';

const FLAG_EMOJIS: Record<string, string> = {
  CH: '🇨🇭',
  DE: '🇩🇪',
  AT: '🇦🇹',
  FR: '🇫🇷',
  IT: '🇮🇹',
  US: '🇺🇸',
  GB: '🇬🇧',
  NL: '🇳🇱',
};

interface SalesMapProps {
  data: GeoData[];
}

export function SalesMap({ data }: SalesMapProps) {
  const sorted = [...data].sort((a, b) => a.value - b.value);
  const colors = colorByName(data.map((d) => ({ name: d.country, value: d.value })));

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
      data: sorted.map((d) => `${FLAG_EMOJIS[d.code] ?? ''} ${d.country}`),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#64748B', fontSize: 12 },
    },
    series: [
      {
        type: 'bar',
        data: sorted.map((d) => ({
          value: d.value,
          itemStyle: {
            color: colors.get(d.country),
            borderRadius: [0, 4, 4, 0],
          },
        })),
        barMaxWidth: 24,
        label: {
          show: true,
          position: 'right',
          formatter: (params: { value: number }) => `CHF ${formatAxisCHF(params.value)}`,
          color: '#64748B',
          fontSize: 10,
        },
      },
    ],
  };

  return (
    <div className="flex flex-col h-full">
      <p className="text-xs mb-2 px-1 flex-shrink-0" style={{ color: '#94A3B8' }}>
        Karte · Umsatz nach Land
      </p>
      <ReactECharts option={option} style={{ height: '100%', width: '100%', minHeight: '160px' }} />
    </div>
  );
}
