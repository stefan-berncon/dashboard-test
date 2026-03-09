import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X } from 'lucide-react';
import { SeriesAccordion } from './SeriesAccordion';
import type { DataSeries } from './SeriesAccordion';
import { useDashboardStore } from '../../store/dashboardStore';
import { CHART_COLORS } from '../../lib/formatters';

interface EditPanelProps {
  open: boolean;
  widgetId: string;
  title: string;
  color: string;
  onClose: () => void;
}

export function EditPanel({ open, widgetId, title, color, onClose }: EditPanelProps) {
  const storedColor = useDashboardStore((s) => s.widgetColors[widgetId]);
  const activeColor = storedColor ?? color ?? CHART_COLORS[0];

  const series: DataSeries[] = [
    { id: '1', title, description: 'Liniendiagramm · CHF', color: activeColor },
  ];

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          {/* Overlay */}
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0"
            style={{ backgroundColor: 'rgba(15,23,41,0.3)', zIndex: 10000 }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            key="panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed top-0 right-0 h-full bg-white flex flex-col"
            style={{ width: 400, zIndex: 10001, boxShadow: '-4px 0 24px rgba(15,23,41,0.10)' }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-5 py-4 border-b flex-shrink-0"
              style={{ borderColor: '#E8ECF4' }}
            >
              <h2
                className="text-sm font-semibold truncate pr-4"
                style={{ color: '#0F1729', fontFamily: 'var(--font-display)' }}
              >
                {title}
              </h2>
              <button
                onClick={onClose}
                className="flex-shrink-0 p-1.5 rounded-md hover:bg-slate-100 transition-colors"
                aria-label="Panel schliessen"
              >
                <X className="w-4 h-4" style={{ color: '#64748B' }} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-3">
              <SeriesAccordion series={series} widgetId={widgetId} />
              <button
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border text-sm font-medium transition-colors hover:bg-slate-50"
                style={{ borderColor: '#2DD4A8', borderStyle: 'dashed', color: '#2DD4A8' }}
              >
                <Plus className="w-4 h-4" />
                Datenreihe hinzufügen
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
}
