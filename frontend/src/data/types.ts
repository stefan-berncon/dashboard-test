export interface DateRange {
  from: Date;
  to: Date;
}

export interface KpiValue {
  value: number;
  unit: string;
  trend: number; // percentage change
  period: string;
}

export interface TimeSeriesData {
  month: string;
  value: number;
}

export interface GeoData {
  country: string;
  code: string; // ISO 3166-1 alpha-2
  value: number;
}

export interface CategoryData {
  name: string;
  value: number;
  color?: string;
}

export interface StackedTimeSeriesData {
  month: string;
  [key: string]: number | string; // dynamic series keys
}

export type BexioModule = 'Buchhaltung' | 'Verkauf' | 'Kontakte' | 'Projekte';
export type VizType = 'bar' | 'line' | 'area' | 'donut' | 'stackedBar' | 'groupedBar' | 'map' | 'kpi';

export interface ChartTemplate {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  module: BexioModule;
  vizType: VizType;
  size: 'kpi' | 'half' | 'third' | 'full';
  tier: 'free' | 'pro';
  badge?: 'new' | 'pro';
  dataSource: string;
}

export interface WidgetLayout {
  id: string;
  templateId: string;
  order: number;
  size: 'kpi' | 'half' | 'third' | 'full';
  // react-grid-layout position (lg breakpoint, 12-col grid)
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DataProvider {
  getNetSales(period: DateRange): Promise<KpiValue>;
  getCustomerLTV(period: DateRange): Promise<KpiValue>;
  getTotalProducts(period: DateRange): Promise<KpiValue>;
  getWorkedHours(period: DateRange): Promise<KpiValue>;
  getBilledHours(period: DateRange): Promise<KpiValue>;
  getRevenueByMonth(period: DateRange): Promise<TimeSeriesData[]>;
  getSalesByCountry(period: DateRange): Promise<GeoData[]>;
  getSalesByCustomer(period: DateRange): Promise<CategoryData[]>;
  getSalesByProduct(period: DateRange): Promise<CategoryData[]>;
  getMonthlySalesByCustomer(period: DateRange): Promise<StackedTimeSeriesData[]>;
  getHoursByProject(period: DateRange): Promise<StackedTimeSeriesData[]>;
}
