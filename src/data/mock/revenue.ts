import type { TimeSeriesData } from '../types';

// 12 months of CHF revenue data (2024)
// Swiss KMU seasonality: lower Jan-Feb, ramp up spring, summer dip, peak Oct-Nov, slight Dec drop
export const mockRevenue: TimeSeriesData[] = [
  { month: 'Jan', value: 78400 },
  { month: 'Feb', value: 82100 },
  { month: 'Mär', value: 96500 },
  { month: 'Apr', value: 108200 },
  { month: 'Mai', value: 115600 },
  { month: 'Jun', value: 112300 },
  { month: 'Jul', value: 98700 },
  { month: 'Aug', value: 101200 },
  { month: 'Sep', value: 118400 },
  { month: 'Okt', value: 132800 },
  { month: 'Nov', value: 129500 },
  { month: 'Dez', value: 113980 },
];
