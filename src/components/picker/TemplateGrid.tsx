import { useTranslation } from 'react-i18next';
import { TemplateCard } from './TemplateCard';
import type { ChartTemplate } from '../../data/types';

interface TemplateGridProps {
  templates: ChartTemplate[];
  activeTemplateIds: Set<string>;
  onAdd: (id: string) => void;
}

export function TemplateGrid({ templates, activeTemplateIds, onAdd }: TemplateGridProps) {
  const { t } = useTranslation();

  if (templates.length === 0) {
    return (
      <div className="flex items-center justify-center py-16 text-center">
        <p className="text-sm" style={{ color: '#94A3B8' }}>
          {t('picker.emptyFilter')}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {templates.map((template) => (
        <TemplateCard
          key={template.id}
          template={template}
          isActive={activeTemplateIds.has(template.id)}
          onAdd={onAdd}
        />
      ))}
    </div>
  );
}
