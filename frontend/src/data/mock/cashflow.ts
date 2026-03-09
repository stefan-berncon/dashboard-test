import type { StackedTimeSeriesData } from '../types';

const months = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];

const inflow =  [88400, 92100, 106500, 118200, 125600, 122300, 108700, 111200, 128400, 142800, 139500, 123980];
const outflow = [72300, 75800,  88200,  96400, 102100,  99800,  89200,  91500, 104600, 116200, 113400, 101200];

export const mockCashflow: StackedTimeSeriesData[] = months.map((month, i) => ({
  month,
  Einnahmen: inflow[i],
  Ausgaben: outflow[i],
}));

export const CASHFLOW_SERIES_KEYS = ['Einnahmen', 'Ausgaben'];
