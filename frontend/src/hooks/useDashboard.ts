import { useDashboardStore } from '../store/dashboardStore';
import { getTemplateById, templates } from '../data/templates';
import type { ChartTemplate } from '../data/types';

export function useDashboard() {
  const widgets = useDashboardStore((s) => s.widgets);
  const addWidget = useDashboardStore((s) => s.addWidget);
  const removeWidget = useDashboardStore((s) => s.removeWidget);
  const reorderWidgets = useDashboardStore((s) => s.reorderWidgets);
  const updateLayout = useDashboardStore((s) => s.updateLayout);

  const activeTemplateIds = new Set(widgets.map((w) => w.templateId));

  const getTemplate = (templateId: string): ChartTemplate | undefined =>
    getTemplateById(templateId);

  const kpiWidgets = widgets
    .filter((w) => getTemplateById(w.templateId)?.size === 'kpi')
    .sort((a, b) => a.order - b.order);

  const chartWidgets = widgets
    .filter((w) => {
      const tpl = getTemplateById(w.templateId);
      return tpl && tpl.size !== 'kpi';
    })
    .sort((a, b) => a.order - b.order);

  return {
    widgets,
    kpiWidgets,
    chartWidgets,
    activeTemplateIds,
    addWidget,
    removeWidget,
    reorderWidgets,
    updateLayout,
    getTemplate,
    allTemplates: templates,
  };
}
