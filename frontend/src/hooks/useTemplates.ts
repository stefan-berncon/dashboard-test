import { useMemo, useState } from 'react';
import { templates } from '../data/templates';
import type { BexioModule, VizType, ChartTemplate } from '../data/types';

const vizTypeMap: Record<string, VizType> = {
  'Bar': 'bar',
  'Line': 'line',
  'Area': 'area',
  'Donut': 'donut',
  'Stacked Bar': 'stackedBar',
  'Grouped Bar': 'groupedBar',
  'Map': 'map',
  'KPI': 'kpi',
};

interface FilterState {
  search: string;
  module: string;
  vizType: string;
}

export function useTemplates() {
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    module: 'Alle',
    vizType: 'Alle',
  });

  const filtered = useMemo<ChartTemplate[]>(() => {
    return templates.filter((t) => {
      const matchSearch =
        filters.search.trim() === '' ||
        t.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        t.description.toLowerCase().includes(filters.search.toLowerCase());

      const matchModule =
        filters.module === 'Alle' ||
        t.module === (filters.module as BexioModule);

      const matchViz =
        filters.vizType === 'Alle' ||
        t.vizType === vizTypeMap[filters.vizType];

      return matchSearch && matchModule && matchViz;
    });
  }, [filters]);

  const freeCount = templates.filter((t) => t.tier === 'free').length;

  return {
    filtered,
    filters,
    setFilters,
    total: templates.length,
    freeCount,
  };
}
