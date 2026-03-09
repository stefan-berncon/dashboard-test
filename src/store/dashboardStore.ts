import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { WidgetLayout } from '../data/types';
import { getTemplateById } from '../data/templates';

interface DashboardStore {
  widgets: WidgetLayout[];
  addWidget: (templateId: string) => void;
  removeWidget: (id: string) => void;
  reorderWidgets: (ids: string[]) => void;
}

const defaultWidgets: WidgetLayout[] = [
  { id: 'default-1', templateId: 'net-sales-kpi', order: 0, size: 'kpi' },
  { id: 'default-2', templateId: 'customer-ltv-kpi', order: 1, size: 'kpi' },
  { id: 'default-3', templateId: 'products-kpi', order: 2, size: 'kpi' },
  { id: 'default-4', templateId: 'worked-hours-kpi', order: 3, size: 'kpi' },
  { id: 'default-5', templateId: 'billed-hours-kpi', order: 4, size: 'kpi' },
  { id: 'default-6', templateId: 'revenue-by-month', order: 5, size: 'half' },
  { id: 'default-7', templateId: 'sales-by-customer', order: 6, size: 'half' },
  { id: 'default-8', templateId: 'sales-by-product', order: 7, size: 'third' },
  { id: 'default-9', templateId: 'monthly-sales-by-customer', order: 8, size: 'third' },
  { id: 'default-10', templateId: 'hours-by-project', order: 9, size: 'third' },
];

export const useDashboardStore = create<DashboardStore>()(
  persist(
    (set, get) => ({
      widgets: defaultWidgets,

      addWidget: (templateId: string) => {
        const template = getTemplateById(templateId);
        if (!template) return;

        const existing = get().widgets.find((w) => w.templateId === templateId);
        if (existing) return;

        const maxOrder = get().widgets.reduce((max, w) => Math.max(max, w.order), -1);

        const newWidget: WidgetLayout = {
          id: crypto.randomUUID(),
          templateId,
          order: maxOrder + 1,
          size: template.size,
        };

        set((state) => ({ widgets: [...state.widgets, newWidget] }));
      },

      removeWidget: (id: string) => {
        set((state) => ({
          widgets: state.widgets.filter((w) => w.id !== id),
        }));
      },

      reorderWidgets: (ids: string[]) => {
        set((state) => {
          const reordered = ids
            .map((id, index) => {
              const widget = state.widgets.find((w) => w.id === id);
              if (!widget) return null;
              return { ...widget, order: index };
            })
            .filter((w): w is WidgetLayout => w !== null);
          return { widgets: reordered };
        });
      },
    }),
    {
      name: 'bits-baer-dashboard',
    }
  )
);
