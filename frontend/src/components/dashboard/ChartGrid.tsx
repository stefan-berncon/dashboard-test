import { useQuery } from '@tanstack/react-query';
import { ChartCard } from './ChartCard';
import { useDashboard } from '../../hooks/useDashboard';
import { mockDataProvider } from '../../data/provider';
import { DEFAULT_PERIOD } from '../../lib/formatters';
import { CUSTOMER_SERIES_KEYS } from '../../data/mock/customers';
import { PROJECT_SERIES_KEYS } from '../../data/mock/hours';
import { RevenueChart } from '../charts/RevenueChart';
import { CustomerDonut } from '../charts/CustomerDonut';
import { ProductBar } from '../charts/ProductBar';
import { MonthlySalesBar } from '../charts/MonthlySalesBar';
import { HoursArea } from '../charts/HoursArea';
import { SalesMap } from '../charts/SalesMap';
import { CashflowBar } from '../charts/CashflowBar';
import type { WidgetLayout, ChartTemplate, TimeSeriesData, GeoData, CategoryData, StackedTimeSeriesData } from '../../data/types';

type ChartData =
  | TimeSeriesData[]
  | GeoData[]
  | CategoryData[]
  | StackedTimeSeriesData[];

function fetchChartData(dataSource: string): Promise<ChartData> {
  switch (dataSource) {
    case 'getRevenueByMonth':
      return mockDataProvider.getRevenueByMonth(DEFAULT_PERIOD);
    case 'getSalesByCountry':
      return mockDataProvider.getSalesByCountry(DEFAULT_PERIOD);
    case 'getSalesByCustomer':
      return mockDataProvider.getSalesByCustomer(DEFAULT_PERIOD);
    case 'getSalesByProduct':
      return mockDataProvider.getSalesByProduct(DEFAULT_PERIOD);
    case 'getMonthlySalesByCustomer':
      return mockDataProvider.getMonthlySalesByCustomer(DEFAULT_PERIOD);
    case 'getHoursByProject':
      return mockDataProvider.getHoursByProject(DEFAULT_PERIOD);
    case 'getCashflow':
      return (mockDataProvider as unknown as { getCashflow: (p: typeof DEFAULT_PERIOD) => Promise<StackedTimeSeriesData[]> }).getCashflow(DEFAULT_PERIOD);
    default:
      return Promise.resolve([]);
  }
}

function ChartContent({ dataSource, data }: { dataSource: string; data: ChartData }) {
  switch (dataSource) {
    case 'getRevenueByMonth':
      return <RevenueChart data={data as TimeSeriesData[]} />;
    case 'getSalesByCountry':
      return <SalesMap data={data as GeoData[]} />;
    case 'getSalesByCustomer':
      return <CustomerDonut data={data as CategoryData[]} />;
    case 'getSalesByProduct':
      return <ProductBar data={data as CategoryData[]} />;
    case 'getMonthlySalesByCustomer':
      return <MonthlySalesBar data={data as StackedTimeSeriesData[]} seriesKeys={CUSTOMER_SERIES_KEYS} />;
    case 'getHoursByProject':
      return <HoursArea data={data as StackedTimeSeriesData[]} seriesKeys={PROJECT_SERIES_KEYS} />;
    case 'getCashflow':
      return <CashflowBar data={data as StackedTimeSeriesData[]} />;
    default:
      return <div className="flex items-center justify-center h-full text-sm" style={{ color: '#94A3B8' }}>Kein Chart verfügbar</div>;
  }
}

function ChartWidgetCard({ widget, template, onRemove }: { widget: WidgetLayout; template: ChartTemplate; onRemove: () => void }) {
  const { data, isLoading } = useQuery<ChartData>({
    queryKey: ['chartData', widget.templateId],
    queryFn: () => fetchChartData(template.dataSource),
    staleTime: 5 * 60 * 1000,
  });

  const subtitle = `Letztes Jahr (1. Jan. – 31. Dez. 2024)`;

  return (
    <ChartCard widgetId={widget.id} title={template.title} subtitle={subtitle} onRemove={onRemove}>
      {isLoading || !data ? (
        <div className="flex items-center justify-center h-[280px]">
          <div className="space-y-3 w-full px-4">
            <div className="h-4 rounded animate-pulse" style={{ backgroundColor: '#F1F5F9', width: '40%' }} />
            <div className="h-48 rounded-lg animate-pulse" style={{ backgroundColor: '#F1F5F9' }} />
          </div>
        </div>
      ) : (
        <ChartContent dataSource={template.dataSource} data={data} />
      )}
    </ChartCard>
  );
}

export function ChartGrid() {
  const { chartWidgets, removeWidget, getTemplate } = useDashboard();

  if (chartWidgets.length === 0) return null;

  const halfWidgets = chartWidgets.filter((w) => w.size === 'half');
  const thirdWidgets = chartWidgets.filter((w) => w.size === 'third');
  const fullWidgets = chartWidgets.filter((w) => w.size === 'full');

  return (
    <div className="space-y-4">
      {/* Full-width widgets */}
      {fullWidgets.map((widget) => {
        const template = getTemplate(widget.templateId);
        if (!template) return null;
        return (
          <div key={widget.id}>
            <ChartWidgetCard widget={widget} template={template} onRemove={() => removeWidget(widget.id)} />
          </div>
        );
      })}

      {/* Half-width widgets (2-col grid) */}
      {halfWidgets.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {halfWidgets.map((widget) => {
            const template = getTemplate(widget.templateId);
            if (!template) return null;
            return (
              <ChartWidgetCard
                key={widget.id}
                widget={widget}
                template={template}
                onRemove={() => removeWidget(widget.id)}
              />
            );
          })}
        </div>
      )}

      {/* Third-width widgets (3-col grid) */}
      {thirdWidgets.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {thirdWidgets.map((widget) => {
            const template = getTemplate(widget.templateId);
            if (!template) return null;
            return (
              <ChartWidgetCard
                key={widget.id}
                widget={widget}
                template={template}
                onRemove={() => removeWidget(widget.id)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
