import ReactECharts from 'echarts-for-react';
import type { CategoryData } from '../../data/types';
import { colorByName, CHART_COLORS } from '../../lib/formatters';

// ─── Legend helpers ───────────────────────────────────────────────────────────

/** Swiss-formatted CHF string: CHF 218'600 */
function fmtCHF(value: number): string {
  return `CHF\u202F${Math.round(value).toLocaleString('de-CH')}`;
}

function fmtPct(value: number, total: number): string {
  return `${((value / total) * 100).toFixed(1)}%`;
}

function fmtCenter(total: number): string {
  if (total >= 1_000_000) return `${(total / 1_000_000).toFixed(2)}M`;
  if (total >= 1_000)     return `${(total / 1_000).toFixed(0)}k`;
  return String(Math.round(total));
}

const ANDERE_COLOR = '#CBD5E1';

// ─── DonutChart ───────────────────────────────────────────────────────────────

/**
 * Reusable donut chart with a right-side legend table.
 * Layout: donut left ~42% | legend table right ~58%.
 * Legend columns: ● | Name | CHF value | Percentage
 * Top `maxVisible` entries shown individually; remainder grouped as "Andere".
 *
 * This is the DEFAULT style for ALL donut charts in the app.
 */
export interface DonutChartProps {
  data: CategoryData[];
  palette?: string[];
  /** Number of top entries shown individually; rest → "Andere". Default: 5 */
  maxVisible?: number;
}

export function DonutChart({ data, palette = CHART_COLORS, maxVisible = 5 }: DonutChartProps) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const sorted = [...data].sort((a, b) => b.value - a.value);

  const visible = sorted.slice(0, maxVisible);
  const others  = sorted.slice(maxVisible);
  const othersTotal = others.reduce((sum, d) => sum + d.value, 0);

  const colors = colorByName(data, palette);

  const getColor = (name: string) =>
    name === 'Andere' ? ANDERE_COLOR : (colors.get(name) ?? palette[0]);

  // Legend rows: visible items + optional "Andere"
  const legendRows: CategoryData[] = [
    ...visible,
    ...(others.length > 0 ? [{ name: 'Andere', value: othersTotal }] : []),
  ];

  // ECharts series data — same grouping as legend
  const pieData = legendRows.map((d) => ({
    name: d.name,
    value: d.value,
    itemStyle: { color: getColor(d.name) },
  }));

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: (p: { name: string; value: number; percent: number }) =>
        `${p.name}<br/>${fmtCHF(p.value)} (${p.percent.toFixed(1)}%)`,
      appendToBody: true,
      backgroundColor: '#0F1729',
      borderColor: '#0F1729',
      textStyle: { color: '#FFFFFF', fontSize: 12 },
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: false,
        // No scattered labels — legend is handled in HTML
        label: {
          show: true,
          position: 'center',
          formatter: () => `CHF\n${fmtCenter(total)}`,
          color: '#0F1729',
          fontSize: 12,
          fontWeight: 'bold',
          lineHeight: 20,
        },
        labelLine: { show: false },
        emphasis: {
          label: { show: true },
          itemStyle: { shadowBlur: 8, shadowColor: 'rgba(0,0,0,0.12)' },
        },
        data: pieData,
      },
    ],
  };

  return (
    <div style={{ display: 'flex', height: '100%', width: '100%', minHeight: 160, alignItems: 'center' }}>

      {/* ── Donut (left 42%) ── */}
      <div style={{ width: '42%', height: '100%', flexShrink: 0, minHeight: 0 }}>
        <ReactECharts
          option={option}
          style={{ height: '100%', width: '100%', minHeight: 160 }}
        />
      </div>

      {/* ── Legend table (right 58%) ── */}
      <table
        style={{
          flex: 1,
          minWidth: 0,
          borderCollapse: 'collapse',
          tableLayout: 'fixed',
          width: '100%',
          paddingLeft: 4,
          paddingRight: 4,
        }}
      >
        <tbody>
          {legendRows.map((item) => (
            <tr key={item.name}>
              {/* ● color dot */}
              <td style={{ width: 16, verticalAlign: 'middle', paddingBottom: 7 }}>
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: getColor(item.name),
                    margin: '0 auto',
                  }}
                />
              </td>
              {/* Name */}
              <td
                style={{
                  verticalAlign: 'middle',
                  fontSize: 11,
                  color: '#0F1729',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: 0,
                  paddingRight: 8,
                  paddingBottom: 7,
                }}
              >
                {item.name}
              </td>
              {/* CHF value */}
              <td
                style={{
                  verticalAlign: 'middle',
                  fontSize: 11,
                  color: '#64748B',
                  textAlign: 'right',
                  fontVariantNumeric: 'tabular-nums',
                  whiteSpace: 'nowrap',
                  letterSpacing: '-0.01em',
                  paddingRight: 8,
                  paddingBottom: 7,
                }}
              >
                {fmtCHF(item.value)}
              </td>
              {/* Percentage */}
              <td
                style={{
                  verticalAlign: 'middle',
                  fontSize: 11,
                  color: '#94A3B8',
                  textAlign: 'right',
                  fontVariantNumeric: 'tabular-nums',
                  whiteSpace: 'nowrap',
                  width: 42,
                  paddingBottom: 7,
                }}
              >
                {fmtPct(item.value, total)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
