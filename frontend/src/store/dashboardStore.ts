import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { WidgetLayout } from '../data/types';
import { getTemplateById } from '../data/templates';

interface GridItem {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface DashboardStore {
  widgets: WidgetLayout[];
  widgetColors: Record<string, string>;
  widgetYoy: Record<string, boolean>;
  addWidget: (templateId: string) => void;
  removeWidget: (id: string) => void;
  duplicateWidget: (id: string) => void;
  reorderWidgets: (ids: string[]) => void;
  updateLayout: (layout: GridItem[]) => void;
  setWidgetColor: (id: string, color: string) => void;
  toggleWidgetYoy: (id: string) => void;
}

// Default w/h per size type (lg, 12-col grid, rowHeight=60)
export const SIZE_DEFAULTS: Record<string, { w: number; h: number }> = {
  kpi:   { w: 2, h: 4 },
  half:  { w: 6, h: 7 },
  third: { w: 4, h: 7 },
  full:  { w: 12, h: 7 },
};

const defaultWidgets: WidgetLayout[] = [
  // 5 KPI cards across the top row
  { id: 'default-1', templateId: 'net-sales-kpi',             order: 0, size: 'kpi',   x: 0, y: 0, w: 2, h: 4 },
  { id: 'default-2', templateId: 'customer-ltv-kpi',          order: 1, size: 'kpi',   x: 2, y: 0, w: 2, h: 4 },
  { id: 'default-3', templateId: 'products-kpi',              order: 2, size: 'kpi',   x: 4, y: 0, w: 2, h: 4 },
  { id: 'default-4', templateId: 'worked-hours-kpi',          order: 3, size: 'kpi',   x: 6, y: 0, w: 2, h: 4 },
  { id: 'default-5', templateId: 'billed-hours-kpi',          order: 4, size: 'kpi',   x: 8, y: 0, w: 2, h: 4 },
  // 2 half-width charts
  { id: 'default-6', templateId: 'revenue-by-month',          order: 5, size: 'half',  x: 0, y: 4, w: 6, h: 7 },
  { id: 'default-7', templateId: 'sales-by-customer',         order: 6, size: 'half',  x: 6, y: 4, w: 6, h: 7 },
  // 3 third-width charts
  { id: 'default-8', templateId: 'sales-by-product',          order: 7, size: 'third', x: 0, y: 11, w: 4, h: 7 },
  { id: 'default-9', templateId: 'monthly-sales-by-customer', order: 8, size: 'third', x: 4, y: 11, w: 4, h: 7 },
  { id: 'default-10',templateId: 'hours-by-project',          order: 9, size: 'third', x: 8, y: 11, w: 4, h: 7 },
];

/** Assign default x/y/w/h to widgets that don't have them (migration). */
function assignDefaultPositions(widgets: WidgetLayout[]): WidgetLayout[] {
  let cursor = { x: 0, y: 0, rowH: 0 };
  return widgets.map((w) => {
    if (w.x !== undefined && w.y !== undefined) return w;
    const { w: dw, h: dh } = SIZE_DEFAULTS[w.size] ?? SIZE_DEFAULTS.third;
    if (cursor.x + dw > 12) {
      cursor = { x: 0, y: cursor.y + cursor.rowH, rowH: 0 };
    }
    const positioned = { ...w, x: cursor.x, y: cursor.y, w: dw, h: dh };
    cursor.x += dw;
    cursor.rowH = Math.max(cursor.rowH, dh);
    return positioned;
  });
}

export const useDashboardStore = create<DashboardStore>()(
  persist(
    (set, get) => ({
      widgets: defaultWidgets,
      widgetColors: {},
      widgetYoy: {},

      addWidget: (templateId: string) => {
        const template = getTemplateById(templateId);
        if (!template) return;
        if (get().widgets.find((w) => w.templateId === templateId)) return;

        const { w: dw, h: dh } = SIZE_DEFAULTS[template.size] ?? SIZE_DEFAULTS.third;
        const maxY = get().widgets.reduce((max, w) => Math.max(max, w.y + w.h), 0);
        const maxOrder = get().widgets.reduce((max, w) => Math.max(max, w.order), -1);

        const newWidget: WidgetLayout = {
          id: crypto.randomUUID(),
          templateId,
          order: maxOrder + 1,
          size: template.size,
          x: 0,
          y: maxY,
          w: dw,
          h: dh,
        };
        set((state) => ({ widgets: [...state.widgets, newWidget] }));
      },

      removeWidget: (id: string) => {
        set((state) => ({ widgets: state.widgets.filter((w) => w.id !== id) }));
      },

      duplicateWidget: (id: string) => {
        const widget = get().widgets.find((w) => w.id === id);
        if (!widget) return;
        const maxY = get().widgets.reduce((max, w) => Math.max(max, w.y + w.h), 0);
        const maxOrder = get().widgets.reduce((max, w) => Math.max(max, w.order), -1);
        set((state) => ({
          widgets: [
            ...state.widgets,
            { ...widget, id: crypto.randomUUID(), order: maxOrder + 1, x: 0, y: maxY },
          ],
        }));
      },

      reorderWidgets: (ids: string[]) => {
        set((state) => {
          const reordered = ids
            .map((id, index) => {
              const widget = state.widgets.find((w) => w.id === id);
              return widget ? { ...widget, order: index } : null;
            })
            .filter((w): w is WidgetLayout => w !== null);
          return { widgets: reordered };
        });
      },

      updateLayout: (layout: GridItem[]) => {
        set((state) => ({
          widgets: state.widgets.map((w) => {
            const l = layout.find((item) => item.i === w.id);
            return l ? { ...w, x: l.x, y: l.y, w: l.w, h: l.h } : w;
          }),
        }));
      },

      setWidgetColor: (id: string, color: string) => {
        set((state) => ({ widgetColors: { ...state.widgetColors, [id]: color } }));
      },

      toggleWidgetYoy: (id: string) => {
        set((state) => ({
          widgetYoy: { ...state.widgetYoy, [id]: !(state.widgetYoy[id] ?? false) },
        }));
      },
    }),
    {
      name: 'bits-baer-dashboard-v2',
      version: 3,
      migrate: (persisted: unknown, version: number) => {
        const state = persisted as {
          widgets?: WidgetLayout[];
          widgetColors?: Record<string, string>;
          widgetYoy?: Record<string, boolean>;
        };
        if (version === 0 && state.widgets) {
          return { ...state, widgets: assignDefaultPositions(state.widgets), widgetColors: {}, widgetYoy: {} };
        }
        if (version === 1) return { ...state, widgetColors: {}, widgetYoy: {} };
        if (version === 2) return { ...state, widgetYoy: {} };
        return state;
      },
    }
  )
);
