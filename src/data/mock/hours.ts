import type { StackedTimeSeriesData } from '../types';

const projects = ['Projekt Alpha', 'Projekt Beta', 'Projekt Gamma', 'Interne Aufgaben'];

const months = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];

const rawData: number[][] = [
  [180, 195, 210, 225, 240, 230, 195, 205, 235, 260, 245, 215],
  [120, 130, 145, 160, 170, 165, 140, 148, 168, 185, 178, 155],
  [95, 105, 115, 125, 135, 130, 110, 118, 132, 148, 140, 122],
  [80, 85, 90, 92, 95, 90, 85, 88, 92, 98, 94, 88],
];

export const mockHoursByProject: StackedTimeSeriesData[] = months.map((month, i) => {
  const row: StackedTimeSeriesData = { month };
  projects.forEach((project, pi) => {
    row[project] = rawData[pi][i];
  });
  return row;
});

export const PROJECT_SERIES_KEYS = projects;
