import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { AppShell } from '../layout/AppShell';
import { EmptyState } from '../layout/EmptyState';
import { KpiRow } from './KpiRow';
import { ChartGrid } from './ChartGrid';
import { useDashboard } from '../../hooks/useDashboard';

export function DashboardView() {
  const { t } = useTranslation();
  const { widgets } = useDashboard();
  const hasWidgets = widgets.length > 0;

  const headerRight = (
    <Link
      to="/templates"
      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-95"
      style={{ backgroundColor: '#2DD4A8' }}
    >
      <Plus className="w-4 h-4" />
      {t('header.addChart')}
    </Link>
  );

  return (
    <AppShell headerRight={headerRight} title={t('dashboard.title')}>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        {!hasWidgets ? (
          <EmptyState />
        ) : (
          <>
            <KpiRow />
            <ChartGrid />
          </>
        )}
      </motion.div>
    </AppShell>
  );
}
