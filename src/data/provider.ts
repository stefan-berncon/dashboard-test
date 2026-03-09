import type { DateRange, KpiValue, TimeSeriesData, GeoData, CategoryData, StackedTimeSeriesData, DataProvider } from './types';
import { mockNetSales, mockCustomerLTV, mockTotalProducts, mockWorkedHours, mockBilledHours } from './mock/kpis';
import { mockRevenue } from './mock/revenue';
import { mockSalesByCustomer, mockMonthlySalesByCustomer } from './mock/customers';
import { mockSalesByProduct } from './mock/products';
import { mockHoursByProject } from './mock/hours';
import { mockCashflow } from './mock/cashflow';

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const geoData: GeoData[] = [
  { country: 'Schweiz', code: 'CH', value: 892400 },
  { country: 'Deutschland', code: 'DE', value: 186500 },
  { country: 'Österreich', code: 'AT', value: 98200 },
  { country: 'Frankreich', code: 'FR', value: 54800 },
  { country: 'Italien', code: 'IT', value: 15480 },
];

class MockDataProvider implements DataProvider {
  async getNetSales(_period: DateRange): Promise<KpiValue> {
    await delay(50);
    return mockNetSales;
  }

  async getCustomerLTV(_period: DateRange): Promise<KpiValue> {
    await delay(50);
    return mockCustomerLTV;
  }

  async getTotalProducts(_period: DateRange): Promise<KpiValue> {
    await delay(50);
    return mockTotalProducts;
  }

  async getWorkedHours(_period: DateRange): Promise<KpiValue> {
    await delay(50);
    return mockWorkedHours;
  }

  async getBilledHours(_period: DateRange): Promise<KpiValue> {
    await delay(50);
    return mockBilledHours;
  }

  async getRevenueByMonth(_period: DateRange): Promise<TimeSeriesData[]> {
    await delay(50);
    return mockRevenue;
  }

  async getSalesByCountry(_period: DateRange): Promise<GeoData[]> {
    await delay(50);
    return geoData;
  }

  async getSalesByCustomer(_period: DateRange): Promise<CategoryData[]> {
    await delay(50);
    return mockSalesByCustomer;
  }

  async getSalesByProduct(_period: DateRange): Promise<CategoryData[]> {
    await delay(50);
    return mockSalesByProduct;
  }

  async getMonthlySalesByCustomer(_period: DateRange): Promise<StackedTimeSeriesData[]> {
    await delay(50);
    return mockMonthlySalesByCustomer;
  }

  async getHoursByProject(_period: DateRange): Promise<StackedTimeSeriesData[]> {
    await delay(50);
    return mockHoursByProject;
  }

  async getCashflow(_period: DateRange): Promise<StackedTimeSeriesData[]> {
    await delay(50);
    return mockCashflow;
  }
}

export const mockDataProvider = new MockDataProvider();
