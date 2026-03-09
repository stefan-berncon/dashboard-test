import type { KpiValue } from '../types';

export const mockNetSales: KpiValue = {
  value: 1247380,
  unit: 'CHF',
  trend: 12.3,
  period: 'Letztes Jahr (1. Jan. – 31. Dez. 2024)',
};

export const mockCustomerLTV: KpiValue = {
  value: 5832,
  unit: 'CHF',
  trend: 7.8,
  period: 'Letztes Jahr (1. Jan. – 31. Dez. 2024)',
};

export const mockTotalProducts: KpiValue = {
  value: 21450,
  unit: 'Stk.',
  trend: 4.2,
  period: 'Letztes Jahr (1. Jan. – 31. Dez. 2024)',
};

export const mockWorkedHours: KpiValue = {
  value: 7284,
  unit: 'Std.',
  trend: -2.1,
  period: 'Letztes Jahr (1. Jan. – 31. Dez. 2024)',
};

export const mockBilledHours: KpiValue = {
  value: 6120,
  unit: 'Std.',
  trend: 5.6,
  period: 'Letztes Jahr (1. Jan. – 31. Dez. 2024)',
};
