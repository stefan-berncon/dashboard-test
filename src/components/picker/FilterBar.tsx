import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BEXIO_MODULES, VIZ_TYPES } from '../../lib/constants';

interface FilterBarProps {
  search: string;
  module: string;
  vizType: string;
  onSearchChange: (v: string) => void;
  onModuleChange: (v: string) => void;
  onVizTypeChange: (v: string) => void;
}

export function FilterBar({
  search,
  module,
  vizType,
  onSearchChange,
  onModuleChange,
  onVizTypeChange,
}: FilterBarProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-wrap items-center gap-3 mb-6">
      {/* Search input */}
      <div className="relative flex-1 min-w-[180px]">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
          style={{ color: '#94A3B8' }}
        />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t('picker.searchPlaceholder')}
          className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border outline-none transition-colors"
          style={{
            borderColor: '#E8ECF4',
            backgroundColor: '#FFFFFF',
            color: '#0F1729',
          }}
          onFocus={(e) => { e.currentTarget.style.borderColor = '#2DD4A8'; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = '#E8ECF4'; }}
        />
      </div>

      {/* Module filter */}
      <select
        value={module}
        onChange={(e) => onModuleChange(e.target.value)}
        className="px-3 py-2 text-sm rounded-lg border outline-none cursor-pointer transition-colors"
        style={{
          borderColor: '#E8ECF4',
          backgroundColor: '#FFFFFF',
          color: module === 'Alle' ? '#94A3B8' : '#0F1729',
          minWidth: '140px',
        }}
        aria-label={t('picker.moduleFilter')}
      >
        {BEXIO_MODULES.map((m) => (
          <option key={m} value={m}>{m === 'Alle' ? t('picker.moduleFilter') + ': Alle' : m}</option>
        ))}
      </select>

      {/* Viz type filter */}
      <select
        value={vizType}
        onChange={(e) => onVizTypeChange(e.target.value)}
        className="px-3 py-2 text-sm rounded-lg border outline-none cursor-pointer transition-colors"
        style={{
          borderColor: '#E8ECF4',
          backgroundColor: '#FFFFFF',
          color: vizType === 'Alle' ? '#94A3B8' : '#0F1729',
          minWidth: '140px',
        }}
        aria-label={t('picker.vizFilter')}
      >
        {VIZ_TYPES.map((v) => (
          <option key={v} value={v}>{v === 'Alle' ? t('picker.vizFilter') + ': Alle' : v}</option>
        ))}
      </select>
    </div>
  );
}
