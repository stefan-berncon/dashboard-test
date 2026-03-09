import { useState } from 'react';
import {
  TrendingUp, Users, Package, Clock, Receipt, BarChart2, Map,
  PieChart, BarChart, LayoutTemplate, Activity, ArrowUpDown, Check, Zap,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ChartTemplate } from '../../data/types';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  TrendingUp, Users, Package, Clock, Receipt, BarChart2, Map,
  PieChart, BarChart, LayoutTemplate, Activity, ArrowUpDown,
};

interface TemplateCardProps {
  template: ChartTemplate;
  isActive: boolean;
  onAdd: (id: string) => void;
}

export function TemplateCard({ template, isActive, onAdd }: TemplateCardProps) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  const IconComponent = ICON_MAP[template.icon] ?? BarChart;
  const isPro = template.tier === 'pro';
  const isNew = template.badge === 'new';
  const descLong = template.description.length > 100;
  const descText = descLong && !expanded
    ? template.description.slice(0, 100) + '…'
    : template.description;

  return (
    <div
      className="group rounded-xl border bg-white p-4 flex flex-col gap-3 transition-all duration-200 cursor-default"
      style={{ borderColor: '#E8ECF4', boxShadow: '0 1px 3px 0 rgba(15,23,41,0.06)' }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = '#2DD4A8';
        e.currentTarget.style.boxShadow =
          '0 8px 24px 0 rgba(15,23,41,0.10), 0 2px 6px -1px rgba(15,23,41,0.06)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = '#E8ECF4';
        e.currentTarget.style.boxShadow = '0 1px 3px 0 rgba(15,23,41,0.06)';
      }}
    >
      {/* Top row: icon + title + badge + action */}
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div
          className="flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: isPro ? '#F3E8FF' : '#ECFDF5' }}
        >
          <IconComponent
            className="w-4.5 h-4.5"
            style={{ color: isPro ? '#8B5CF6' : '#2DD4A8' }}
          />
        </div>

        {/* Title + badge */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="text-sm font-semibold leading-tight"
              style={{ color: '#0F1729', fontFamily: 'var(--font-display)' }}
            >
              {template.title}
            </span>
            {isPro && (
              <span
                className="text-xs font-bold px-1.5 py-0.5 rounded-md text-white"
                style={{ background: 'linear-gradient(135deg, #8B5CF6, #EC4899)' }}
              >
                PRO
              </span>
            )}
            {isNew && !isPro && (
              <span
                className="text-xs font-bold px-1.5 py-0.5 rounded-md text-white"
                style={{ background: 'linear-gradient(135deg, #2DD4A8, #3B82F6)' }}
              >
                NEU
              </span>
            )}
          </div>
          <p className="text-xs mt-0.5" style={{ color: '#94A3B8' }}>
            {template.module} · {template.vizType}
          </p>
        </div>
      </div>

      {/* Description */}
      <div>
        <p className="text-xs leading-relaxed" style={{ color: '#64748B' }}>
          {descText}
        </p>
        {descLong && (
          <button
            onClick={() => setExpanded((v) => !v)}
            className="text-xs font-medium mt-1 hover:underline"
            style={{ color: '#2DD4A8' }}
          >
            {expanded ? t('picker.less') : t('picker.more')}
          </button>
        )}
      </div>

      {/* Action button */}
      {isPro ? (
        <button
          className="w-full py-2 rounded-lg text-xs font-semibold transition-all hover:opacity-90 text-white"
          style={{ background: 'linear-gradient(135deg, #8B5CF6, #EC4899)' }}
          onClick={() => {/* upgrade flow */}}
        >
          <Zap className="w-3 h-3 inline mr-1" />
          {t('picker.upgrade')}
        </button>
      ) : isActive ? (
        <button
          className="w-full py-2 rounded-lg text-xs font-semibold border transition-all flex items-center justify-center gap-1.5"
          style={{ borderColor: '#2DD4A8', color: '#2DD4A8', backgroundColor: '#ECFDF5' }}
          disabled
        >
          <Check className="w-3.5 h-3.5" />
          {t('picker.added')}
        </button>
      ) : (
        <button
          className="w-full py-2 rounded-lg text-xs font-semibold text-white transition-all hover:opacity-90 active:scale-95"
          style={{ backgroundColor: '#2DD4A8' }}
          onClick={() => onAdd(template.id)}
        >
          {t('picker.add')}
        </button>
      )}
    </div>
  );
}
