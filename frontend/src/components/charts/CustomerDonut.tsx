import ReactECharts from 'echarts-for-react';
import type { CategoryData } from '../../data/types';
import { colorByName, formatCHF } from '../../lib/formatters';

interface CustomerDonutProps {
  data: CategoryData[];
}

export function CustomerDonut({ data }: CustomerDonutProps) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const colors = colorByName(data);

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: (params: { name: string; value: number; percent: number }) =>
        `${params.name}<br/>${formatCHF(params.value)} (${params.percent}%)`,
      backgroundColor: '#0F1729',
      borderColor: '#0F1729',
      textStyle: { color: '#FFFFFF', fontSize: 12 },
    },
    legend: {
      orient: 'vertical',
      right: 0,
      top: 'middle',
      itemWidth: 10,
      itemHeight: 10,
      textStyle: { color: '#64748B', fontSize: 11 },
      formatter: (name: string) => {
        const item = data.find((d) => d.name === name);
        const pct = item ? ((item.value / total) * 100).toFixed(1) : '0';
        const shortName = name.length > 18 ? name.slice(0, 16) + '…' : name;
        return `${shortName}  ${pct}%`;
      },
    },
    series: [
      {
        type: 'pie',
        radius: ['45%', '70%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        label: {
          show: true,
          position: 'center',
          formatter: () => `CHF\n${(total / 1000000).toFixed(2)}M`,
          color: '#0F1729',
          fontSize: 13,
          fontWeight: 'bold',
          lineHeight: 20,
        },
        emphasis: {
          label: { show: true },
          itemStyle: { shadowBlur: 8, shadowColor: 'rgba(0,0,0,0.12)' },
        },
        data: data.map((d) => ({
          name: d.name,
          value: d.value,
          itemStyle: { color: colors.get(d.name) },
        })),
      },
    ],
  };

  return <ReactECharts option={option} style={{ height: '100%', width: '100%', minHeight: '160px' }} />;
}
