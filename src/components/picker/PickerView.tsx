import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { AppShell } from '../layout/AppShell';
import { FilterBar } from './FilterBar';
import { TemplateGrid } from './TemplateGrid';
import { useTemplates } from '../../hooks/useTemplates';
import { useDashboard } from '../../hooks/useDashboard';

export function PickerView() {
  const { t } = useTranslation();
  const { filtered, filters, setFilters } = useTemplates();
  const { activeTemplateIds, addWidget } = useDashboard();

  const headerRight = (
    <Link
      to="/"
      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:opacity-90 active:scale-95 border"
      style={{ borderColor: '#E8ECF4', color: '#64748B', backgroundColor: '#FFFFFF' }}
    >
      <ArrowLeft className="w-4 h-4" />
      {t('header.back')}
    </Link>
  );

  return (
    <AppShell headerRight={headerRight} title={t('picker.title')}>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <FilterBar
          search={filters.search}
          module={filters.module}
          vizType={filters.vizType}
          onSearchChange={(v) => setFilters((f) => ({ ...f, search: v }))}
          onModuleChange={(v) => setFilters((f) => ({ ...f, module: v }))}
          onVizTypeChange={(v) => setFilters((f) => ({ ...f, vizType: v }))}
        />

        <TemplateGrid
          templates={filtered}
          activeTemplateIds={activeTemplateIds}
          onAdd={addWidget}
        />
      </motion.div>
    </AppShell>
  );
}
