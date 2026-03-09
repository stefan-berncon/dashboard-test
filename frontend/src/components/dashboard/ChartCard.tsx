import type { ReactNode } from 'react';
import { Info } from 'lucide-react';
import { WidgetActions } from './WidgetActions';
import { CHART_COLORS } from '../../lib/formatters';
import { useDashboardStore } from '../../store/dashboardStore';

interface ChartCardProps {
  widgetId: string;
  title: string;
  subtitle?: string;
  onRemove: () => void;
  children: ReactNode;
}

export function ChartCard({ widgetId, title, subtitle, onRemove, children }: ChartCardProps) {
  const storedColor = useDashboardStore((s) => s.widgetColors[widgetId]);
  const activeColor = storedColor ?? CHART_COLORS[0];
  return (
    <div
      data-export-card={widgetId}
      className="group relative rounded-xl border bg-white flex flex-col h-full transition-all duration-200"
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
      <WidgetActions widgetId={widgetId} title={title} color={activeColor} onRemove={onRemove} />

      {/* Header — drag handle */}
      <div className="drag-handle cursor-grab active:cursor-grabbing px-5 pt-4 pb-2">
        <h3
          className="text-sm font-semibold leading-tight pr-6 flex items-center gap-1"
          style={{ color: '#0F1729', fontFamily: 'var(--font-display)' }}
        >
          <span className="truncate">{title}</span>
          <button
            className="no-drag cursor-default flex-shrink-0 p-0.5 rounded hover:bg-gray-50 transition-colors"
            title="Info"
            aria-label="Chart-Info"
          >
            <Info className="w-3 h-3" style={{ color: '#CBD5E1' }} />
          </button>
        </h3>
        {subtitle && (
          <p
            className="text-xs mt-0.5"
            style={{ color: '#94A3B8', fontFamily: 'var(--font-mono)' }}
          >
            {subtitle}
          </p>
        )}
      </div>

      {/* Chart content — excluded from drag so chart interactions work */}
      <div className="no-drag cursor-default px-4 pb-3 flex-1 min-h-0">
        {children}
      </div>
    </div>
  );
}
