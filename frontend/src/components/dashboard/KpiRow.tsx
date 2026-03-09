import { useQuery } from '@tanstack/react-query';
import { KpiCard } from './KpiCard';
import { useDashboard } from '../../hooks/useDashboard';
import { mockDataProvider } from '../../data/provider';
import { DEFAULT_PERIOD } from '../../lib/formatters';
import type { KpiValue } from '../../data/types';

type KpiDataSource =
  | 'getNetSales'
  | 'getCustomerLTV'
  | 'getTotalProducts'
  | 'getWorkedHours'
  | 'getBilledHours';

const KPI_SOURCES = new Set<string>([
  'getNetSales',
  'getCustomerLTV',
  'getTotalProducts',
  'getWorkedHours',
  'getBilledHours',
]);

function isKpiSource(s: string): s is KpiDataSource {
  return KPI_SOURCES.has(s);
}

function KpiCardWrapper({
  widgetId,
  templateId,
  onRemove,
}: {
  widgetId: string;
  templateId: string;
  onRemove: () => void;
}) {
  const { getTemplate } = useDashboard();
  const template = getTemplate(templateId);

  const dataSource = template?.dataSource ?? '';
  const validSource = isKpiSource(dataSource) ? dataSource : null;

  const { data, isLoading } = useQuery<KpiValue>({
    queryKey: ['kpi', templateId],
    queryFn: () => {
      if (!validSource) return Promise.reject(new Error('Invalid source'));
      return mockDataProvider[validSource](DEFAULT_PERIOD);
    },
    enabled: !!validSource,
    staleTime: 5 * 60 * 1000,
  });

  if (!template) return null;

  return (
    <KpiCard
      key={widgetId}
      widgetId={widgetId}
      template={template}
      data={data}
      isLoading={isLoading}
      onRemove={onRemove}
    />
  );
}

export function KpiRow() {
  const { kpiWidgets, removeWidget } = useDashboard();

  if (kpiWidgets.length === 0) return null;

  return (
    <div className="grid gap-4 mb-6" style={{
      gridTemplateColumns: `repeat(${Math.min(kpiWidgets.length, 5)}, minmax(0, 1fr))`,
    }}>
      {kpiWidgets.map((widget) => (
        <KpiCardWrapper
          key={widget.id}
          widgetId={widget.id}
          templateId={widget.templateId}
          onRemove={() => removeWidget(widget.id)}
        />
      ))}
    </div>
  );
}
