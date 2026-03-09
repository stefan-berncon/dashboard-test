import { TrendingUp, TrendingDown, Info } from 'lucide-react';
import type { KpiValue, ChartTemplate } from '../../data/types';
import { formatCHF, formatNumber, formatPercent } from '../../lib/formatters';
import { WidgetActions } from './WidgetActions';
import { useDashboardStore } from '../../store/dashboardStore';

interface KpiCardProps {
  widgetId: string;
  template: ChartTemplate;
  data: KpiValue | undefined;
  isLoading: boolean;
  onRemove: () => void;
  showYoy?: boolean;
}

function formatKpiValue(value: number, unit: string): string {
  if (unit === 'CHF') return formatCHF(value);
  return `${formatNumber(value)} ${unit}`;
}

export function KpiCard({ widgetId, template, data, isLoading, onRemove, showYoy }: KpiCardProps) {
  const isPositive = (data?.trend ?? 0) >= 0;
  const storedColor = useDashboardStore((s) => s.widgetColors[widgetId]);
  const valueColor = storedColor ?? '#2DD4A8';

  return (
    <div
      data-export-card={widgetId}
      className="drag-handle cursor-grab active:cursor-grabbing group relative rounded-xl border bg-white h-full transition-all duration-200 p-5 flex flex-col gap-3 min-w-0"
      style={{
        borderColor: '#E8ECF4',
        boxShadow: '0 1px 3px 0 rgba(15,23,41,0.06)',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.boxShadow =
          '0 8px 24px 0 rgba(15,23,41,0.10), 0 2px 6px -1px rgba(15,23,41,0.06)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.boxShadow =
          '0 1px 3px 0 rgba(15,23,41,0.06)';
      }}
    >
      <WidgetActions widgetId={widgetId} title={template.title} color={valueColor} onRemove={onRemove} />

      {/* 1. Title */}
      <p
        className="text-sm font-semibold leading-tight pr-6 flex items-center gap-1"
        style={{ color: '#0F1729', fontFamily: 'var(--font-display)' }}
      >
        <span className="truncate">{template.title}</span>
        <button
          className="no-drag cursor-default flex-shrink-0 p-0.5 rounded hover:bg-gray-50 transition-colors"
          title="Info"
          aria-label="KPI-Info"
        >
          <Info className="w-3 h-3" style={{ color: '#CBD5E1' }} />
        </button>
      </p>

      {isLoading || !data ? (
        <div className="space-y-2">
          <div className="h-3 rounded animate-pulse" style={{ backgroundColor: '#F1F5F9', width: '70%' }} />
          <div className="h-7 rounded-md animate-pulse" style={{ backgroundColor: '#F1F5F9', width: '75%' }} />
          <div className="h-4 rounded animate-pulse" style={{ backgroundColor: '#F1F5F9', width: '40%' }} />
        </div>
      ) : (
        <>
          {/* 2. Period */}
          <p
            className="text-xs leading-none -mt-1"
            style={{ color: '#94A3B8', fontFamily: 'var(--font-mono)' }}
          >
            {data.period}
          </p>

          {/* 3. Value */}
          <p
            className="text-2xl font-bold leading-none truncate"
            style={{ color: valueColor, fontFamily: 'var(--font-mono)' }}
          >
            {formatKpiValue(data.value, data.unit)}
          </p>

          {/* 4. Trend — only visible when Vorjahresvergleich is on */}
          {showYoy && (
            <span
              className="inline-flex items-center gap-1 text-sm font-semibold px-1.5 py-1 rounded-md self-start"
              style={{
                backgroundColor: isPositive ? '#ECFDF5' : '#FEF2F2',
                color: isPositive ? '#059669' : '#DC2626',
              }}
            >
              {isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              {formatPercent(data.trend)}
            </span>
          )}
        </>
      )}
    </div>
  );
}
