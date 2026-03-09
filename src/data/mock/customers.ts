import type { CategoryData, StackedTimeSeriesData } from '../types';

export const mockSalesByCustomer: CategoryData[] = [
  { name: 'Müller Haustechnik AG', value: 218600 },
  { name: 'Alpina Consulting GmbH', value: 187400 },
  { name: 'Rösli & Partner AG', value: 164200 },
  { name: 'Berner Schreinerei GmbH', value: 142800 },
  { name: 'Zürcher Immobilien AG', value: 128500 },
  { name: 'Helvetia Services SA', value: 116900 },
  { name: 'Luzerner Metallbau AG', value: 98700 },
  { name: 'Fribourg Design Sàrl', value: 84280 },
];

// Monthly stacked sales by top 4 customers
const customers = [
  'Müller Haustechnik AG',
  'Alpina Consulting GmbH',
  'Rösli & Partner AG',
  'Berner Schreinerei GmbH',
];

const months = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];

const rawData: number[][] = [
  [14200, 15100, 17800, 19200, 20400, 19800, 17200, 17800, 20900, 23400, 22800, 20000],
  [12800, 13400, 15200, 17100, 18200, 17600, 15400, 15900, 18200, 20800, 19600, 17200],
  [11200, 11800, 13400, 14800, 16200, 15800, 13600, 14100, 16200, 18400, 17600, 15800],
  [9800, 10200, 11600, 12800, 14200, 13800, 11800, 12200, 14200, 16100, 15400, 13800],
];

export const mockMonthlySalesByCustomer: StackedTimeSeriesData[] = months.map((month, i) => {
  const row: StackedTimeSeriesData = { month };
  customers.forEach((customer, ci) => {
    row[customer] = rawData[ci][i];
  });
  return row;
});

export const CUSTOMER_SERIES_KEYS = customers;
