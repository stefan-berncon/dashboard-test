import type { ReactNode } from 'react';
import { X, Info } from 'lucide-react';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  onRemove: () => void;
  children: ReactNode;
}

export function ChartCard({ title, subtitle, onRemove, children }: ChartCardProps) {
  return (
    <div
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
      {/* Remove button — excluded from drag */}
      <button
        onClick={onRemove}
        className="no-drag cursor-default absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-md hover:bg-red-50 z-10"
        title="Entfernen"
        aria-label="Widget entfernen"
      >
        <X className="w-3.5 h-3.5" style={{ color: '#94A3B8' }} />
      </button>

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
      <div className="no-drag cursor-default px-3 pb-4 flex-1 min-h-0">
        {children}
      </div>
    </div>
  );
}
