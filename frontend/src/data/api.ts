import type {
  DateRange, KpiValue, TimeSeriesData, GeoData,
  CategoryData, StackedTimeSeriesData, DataProvider,
} from './types';
import { mockCustomerLTV, mockTotalProducts, mockWorkedHours, mockBilledHours } from './mock/kpis';
import { mockSalesByProduct } from './mock/products';
import { mockMonthlySalesByCustomer } from './mock/customers';
import { mockHoursByProject } from './mock/hours';
import { mockCashflow } from './mock/cashflow';

const API_BASE = (import.meta as { env: Record<string, string> }).env.VITE_API_URL ?? 'http://localhost:8000';

const geoData: GeoData[] = [
  { country: 'Schweiz', code: 'CH', value: 892400 },
  { country: 'Deutschland', code: 'DE', value: 186500 },
  { country: 'Österreich', code: 'AT', value: 98200 },
  { country: 'Frankreich', code: 'FR', value: 54800 },
  { country: 'Italien', code: 'IT', value: 15480 },
];

function toIso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

interface RawKpiField { value: number; trend: number | null; period: string }
interface RawKpis { net_sales: RawKpiField; open_debtors: RawKpiField; customer_count: RawKpiField; invoice_count: RawKpiField }
interface RawSeriesItem { label: string; value: number }
interface RawSeriesResponse { data: RawSeriesItem[]; total: number }

export class ApiDataProvider implements DataProvider {
  private async fetchKpis(period: DateRange): Promise<RawKpis> {
    const res = await fetch(`${API_BASE}/api/kpis?from=${toIso(period.from)}&to=${toIso(period.to)}`);
    return res.json();
  }

  async getNetSales(period: DateRange): Promise<KpiValue> {
    const kpis = await this.fetchKpis(period);
    return { value: kpis.net_sales.value, unit: 'CHF', trend: kpis.net_sales.trend ?? 0, period: kpis.net_sales.period };
  }

  async getCustomerLTV(_period: DateRange): Promise<KpiValue> { return mockCustomerLTV; }
  async getTotalProducts(_period: DateRange): Promise<KpiValue> { return mockTotalProducts; }
  async getWorkedHours(_period: DateRange): Promise<KpiValue> { return mockWorkedHours; }
  async getBilledHours(_period: DateRange): Promise<KpiValue> { return mockBilledHours; }

  async getRevenueByMonth(period: DateRange): Promise<TimeSeriesData[]> {
    const res = await fetch(`${API_BASE}/api/revenue/monthly?from=${toIso(period.from)}&to=${toIso(period.to)}`);
    const json: RawSeriesResponse = await res.json();
    return json.data.map((d) => ({ month: d.label, value: d.value }));
  }

  async getSalesByCountry(_period: DateRange): Promise<GeoData[]> { return geoData; }

  async getSalesByCustomer(period: DateRange): Promise<CategoryData[]> {
    const res = await fetch(`${API_BASE}/api/revenue/by-customer?from=${toIso(period.from)}&to=${toIso(period.to)}`);
    const json: RawSeriesResponse = await res.json();
    return json.data.map((d) => ({ name: d.label, value: d.value }));
  }

  async getSalesByProduct(_period: DateRange): Promise<CategoryData[]> { return mockSalesByProduct; }
  async getMonthlySalesByCustomer(_period: DateRange): Promise<StackedTimeSeriesData[]> { return mockMonthlySalesByCustomer; }
  async getHoursByProject(_period: DateRange): Promise<StackedTimeSeriesData[]> { return mockHoursByProject; }
  async getCashflow(_period: DateRange): Promise<StackedTimeSeriesData[]> { return mockCashflow; }
}

export const apiDataProvider = new ApiDataProvider();
