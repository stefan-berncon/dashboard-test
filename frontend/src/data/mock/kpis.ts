import type { KpiValue } from '../types';

export const mockNetSales: KpiValue = {
  value: 1247380,
  unit: 'CHF',
  trend: 12.3,
  period: 'Jan – Dez 2024',
};

export const mockCustomerLTV: KpiValue = {
  value: 5832,
  unit: 'CHF',
  trend: 7.8,
  period: 'Jan – Dez 2024',
};

export const mockTotalProducts: KpiValue = {
  value: 21450,
  unit: 'Stk.',
  trend: 4.2,
  period: 'Jan – Dez 2024',
};

export const mockWorkedHours: KpiValue = {
  value: 7284,
  unit: 'Std.',
  trend: -2.1,
  period: 'Jan – Dez 2024',
};

export const mockBilledHours: KpiValue = {
  value: 6120,
  unit: 'Std.',
  trend: 5.6,
  period: 'Jan – Dez 2024',
};
