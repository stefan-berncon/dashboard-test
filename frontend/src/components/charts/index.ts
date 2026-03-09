export { RevenueChart } from './RevenueChart';
export { DonutChart } from './DonutChart';
export { CustomerDonut } from './CustomerDonut';
export { ProductBar } from './ProductBar';
export { MonthlySalesBar } from './MonthlySalesBar';
export { HoursArea } from './HoursArea';
export { SalesMap } from './SalesMap';
export { CashflowBar } from './CashflowBar';

// Registry: maps dataSource key to component name
export const CHART_REGISTRY: Record<string, string> = {
  getRevenueByMonth: 'RevenueChart',
  getSalesByCountry: 'SalesMap',
  getSalesByCustomer: 'CustomerDonut',
  getSalesByProduct: 'ProductBar',
  getMonthlySalesByCustomer: 'MonthlySalesBar',
  getHoursByProject: 'HoursArea',
  getCashflow: 'CashflowBar',
};
