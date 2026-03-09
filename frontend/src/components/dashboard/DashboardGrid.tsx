import React, { useCallback } from 'react';
import { ResponsiveGridLayout, useContainerWidth } from 'react-grid-layout';
import type { LayoutItem } from 'react-grid-layout';
import { useQuery } from '@tanstack/react-query';
import 'react-grid-layout/css/styles.css';

import { useDashboard } from '../../hooks/useDashboard';
import { useDashboardStore } from '../../store/dashboardStore';
import { apiDataProvider as mockDataProvider } from '../../data/api';
import { DEFAULT_PERIOD } from '../../lib/formatters';
import { CUSTOMER_SERIES_KEYS } from '../../data/mock/customers';
import { PROJECT_SERIES_KEYS } from '../../data/mock/hours';
import { KpiCard } from './KpiCard';
import { ChartCard } from './ChartCard';
import { RevenueChart } from '../charts/RevenueChart';
import { CustomerDonut } from '../charts/CustomerDonut';
import { ProductBar } from '../charts/ProductBar';
import { MonthlySalesBar } from '../charts/MonthlySalesBar';
import { HoursArea } from '../charts/HoursArea';
import { SalesMap } from '../charts/SalesMap';
import { CashflowBar } from '../charts/CashflowBar';
import type {
  WidgetLayout, ChartTemplate, KpiValue,
  TimeSeriesData, GeoData, CategoryData, StackedTimeSeriesData,
} from '../../data/types';

// ─── KPI widget ──────────────────────────────────────────────────────────────

type KpiDataSource = 'getNetSales' | 'getCustomerLTV' | 'getTotalProducts' | 'getWorkedHours' | 'getBilledHours';
const KPI_SOURCES = new Set<string>(['getNetSales', 'getCustomerLTV', 'getTotalProducts', 'getWorkedHours', 'getBilledHours']);

function KpiWidget({ widget, template, onRemove }: { widget: WidgetLayout; template: ChartTemplate; onRemove: () => void }) {
  const src = KPI_SOURCES.has(template.dataSource) ? (template.dataSource as KpiDataSource) : null;
  const showYoy = useDashboardStore((s) => s.widgetYoy[widget.id] ?? false);
  const { data, isLoading } = useQuery<KpiValue>({
    queryKey: ['kpi', widget.templateId],
    queryFn: () => src ? mockDataProvider[src](DEFAULT_PERIOD) : Promise.reject(new Error('invalid')),
    enabled: !!src,
    staleTime: 5 * 60 * 1000,
  });
  return <KpiCard widgetId={widget.id} template={template} data={data} isLoading={isLoading} onRemove={onRemove} showYoy={showYoy} />;
}

// ─── Chart widget ─────────────────────────────────────────────────────────────

type ChartData = TimeSeriesData[] | GeoData[] | CategoryData[] | StackedTimeSeriesData[];

function fetchChartData(dataSource: string): Promise<ChartData> {
  switch (dataSource) {
    case 'getRevenueByMonth':         return mockDataProvider.getRevenueByMonth(DEFAULT_PERIOD);
    case 'getSalesByCountry':         return mockDataProvider.getSalesByCountry(DEFAULT_PERIOD);
    case 'getSalesByCustomer':        return mockDataProvider.getSalesByCustomer(DEFAULT_PERIOD);
    case 'getSalesByProduct':         return mockDataProvider.getSalesByProduct(DEFAULT_PERIOD);
    case 'getMonthlySalesByCustomer': return mockDataProvider.getMonthlySalesByCustomer(DEFAULT_PERIOD);
    case 'getHoursByProject':         return mockDataProvider.getHoursByProject(DEFAULT_PERIOD);
    case 'getCashflow':               return (mockDataProvider as unknown as { getCashflow: (p: typeof DEFAULT_PERIOD) => Promise<StackedTimeSeriesData[]> }).getCashflow(DEFAULT_PERIOD);
    default:                          return Promise.resolve([]);
  }
}

function ChartContent({ dataSource, data, primaryColor, showYoy }: { dataSource: string; data: ChartData; primaryColor?: string; showYoy?: boolean }) {
  switch (dataSource) {
    case 'getRevenueByMonth':         return <RevenueChart data={data as TimeSeriesData[]} primaryColor={primaryColor} showYoy={showYoy} />;
    case 'getSalesByCountry':         return <SalesMap data={data as GeoData[]} />;
    case 'getSalesByCustomer':        return <CustomerDonut data={data as CategoryData[]} primaryColor={primaryColor} />;
    case 'getSalesByProduct':         return <ProductBar data={data as CategoryData[]} primaryColor={primaryColor} />;
    case 'getMonthlySalesByCustomer': return <MonthlySalesBar data={data as StackedTimeSeriesData[]} seriesKeys={CUSTOMER_SERIES_KEYS} showYoy={showYoy} />;
    case 'getHoursByProject':         return <HoursArea data={data as StackedTimeSeriesData[]} seriesKeys={PROJECT_SERIES_KEYS} showYoy={showYoy} />;
    case 'getCashflow':               return <CashflowBar data={data as StackedTimeSeriesData[]} />;
    default: return <div className="flex items-center justify-center h-full text-sm" style={{ color: '#94A3B8' }}>Kein Chart verfügbar</div>;
  }
}

function ChartWidget({ widget, template, onRemove }: { widget: WidgetLayout; template: ChartTemplate; onRemove: () => void }) {
  const primaryColor = useDashboardStore((s) => s.widgetColors[widget.id]);
  const showYoy = useDashboardStore((s) => s.widgetYoy[widget.id] ?? false);
  const { data, isLoading } = useQuery<ChartData>({
    queryKey: ['chartData', widget.templateId],
    queryFn: () => fetchChartData(template.dataSource),
    staleTime: 5 * 60 * 1000,
  });
  return (
    <ChartCard widgetId={widget.id} title={template.title} subtitle="Letztes Jahr (1. Jan. – 31. Dez. 2024)" onRemove={onRemove}>
      {isLoading || !data ? (
        <div className="flex items-center justify-center h-full">
          <div className="space-y-3 w-full px-4">
            <div className="h-4 rounded animate-pulse" style={{ backgroundColor: '#F1F5F9', width: '40%' }} />
            <div className="h-full min-h-[180px] rounded-lg animate-pulse" style={{ backgroundColor: '#F1F5F9' }} />
          </div>
        </div>
      ) : (
        <ChartContent dataSource={template.dataSource} data={data} primaryColor={primaryColor} showYoy={showYoy} />
      )}
    </ChartCard>
  );
}

// ─── Grid ─────────────────────────────────────────────────────────────────────

export function DashboardGrid() {
  const { widgets, removeWidget, getTemplate, updateLayout } = useDashboard();

  const lgLayout: LayoutItem[] = widgets.map((w) => ({
    i: w.id,
    x: w.x,
    y: w.y,
    w: w.w,
    h: w.h,
    minW: 2,
    minH: 3,
  }));

  const smLayout: LayoutItem[] = widgets
    .slice()
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .map((w, idx) => ({ i: w.id, x: 0, y: idx * w.h, w: 1, h: w.h, minW: 1, minH: 3 }));

  const handleLayoutChange = useCallback(
    (currentLayout: readonly LayoutItem[]) => {
      updateLayout(currentLayout.map((l) => ({ i: l.i, x: l.x, y: l.y, w: l.w, h: l.h })));
    },
    [updateLayout]
  );

  const handleResizeStop = useCallback(
    (_layout: readonly LayoutItem[], _old: LayoutItem | null, _next: LayoutItem | null) => {
      window.dispatchEvent(new Event('resize'));
    },
    []
  );

  const { width, containerRef, mounted } = useContainerWidth();

  if (widgets.length === 0) return null;

  return (
    <div ref={containerRef as React.RefObject<HTMLDivElement>}>
    {mounted && <ResponsiveGridLayout
      width={width}
      className="layout"
      layouts={{ lg: lgLayout, sm: smLayout }}
      breakpoints={{ lg: 1200, md: 768, sm: 0 }}
      cols={{ lg: 12, md: 6, sm: 1 }}
      rowHeight={60}
      margin={[8, 8] as const}
      containerPadding={[0, 0] as const}
      dragConfig={{ handle: '.drag-handle', cancel: '.no-drag' }}
      resizeConfig={{ handles: ['se', 'sw'] }}
      onLayoutChange={handleLayoutChange}
      onResizeStop={handleResizeStop}
    >
      {widgets.map((widget) => {
        const template = getTemplate(widget.templateId);
        if (!template) return null;
        return (
          <div key={widget.id} className="group/grid-item">
            {template.size === 'kpi' ? (
              <KpiWidget widget={widget} template={template} onRemove={() => removeWidget(widget.id)} />
            ) : (
              <ChartWidget widget={widget} template={template} onRemove={() => removeWidget(widget.id)} />
            )}
          </div>
        );
      })}
    </ResponsiveGridLayout>}
    </div>
  );
}
