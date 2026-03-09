import { BarChart2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export function EmptyState() {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center justify-center py-24 px-6 text-center">
      <div
        className="flex items-center justify-center w-20 h-20 rounded-2xl mb-6"
        style={{ backgroundColor: '#F1F5F9' }}
      >
        <BarChart2 className="w-10 h-10" style={{ color: '#94A3B8' }} />
      </div>
      <h2
        className="text-xl font-bold mb-2"
        style={{ color: '#0F1729', fontFamily: 'var(--font-display)' }}
      >
        {t('dashboard.emptyTitle')}
      </h2>
      <p className="text-sm mb-6 max-w-sm" style={{ color: '#64748B' }}>
        {t('dashboard.emptyMessage')}
      </p>
      <Link
        to="/templates"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-95"
        style={{ backgroundColor: '#2DD4A8' }}
      >
        {t('dashboard.addChart')}
      </Link>
    </div>
  );
}
