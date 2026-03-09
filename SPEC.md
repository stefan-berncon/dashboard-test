# Bits & Bär — Analytics Dashboard

## Product Vision

A Bexio marketplace add-on that gives Swiss SMEs a customizable analytics dashboard. Users add pre-built chart templates ("Widgets") to visualize their business data — revenue, cashflow, debitoren, margins, project hours, and more.

**Brand:** Bits & Bär (sub-brand of BERNCON GmbH)
**Tagline:** "Sehen, was zählt."
**Target:** Swiss KMUs using Bexio
**UI Header:** The app header displays "Dashboard" — not "Bits & Bär". The brand name is used externally (marketplace listing, marketing) but not shown as the in-app title.

---

## Phase 1 Scope (this spec)

MVP with mock data — no Bexio API integration yet. Focus entirely on the dashboard product experience.

**In scope:**
- Dashboard view with KPI cards and chart widgets in a responsive grid
- Template picker (full-page view) with filters, search, Pro/New badges, Add/Upgrade
- Mock data with realistic Swiss KMU numbers (CHF, Swiss Kontenrahmen)
- DataProvider interface designed for later Bexio API swap
- i18n setup (German default, English ready)
- Responsive layout (Desktop: 3-col grid, Tablet: 2-col, Mobile: 1-col)

**Out of scope (later phases):**
- Bexio OAuth & API integration (Phase 3)
- FastAPI backend + PostgreSQL (Phase 2)
- Drag & Drop / Resize: **implemented in Phase 1** via react-grid-layout
- Chart configuration options (timeframe, filters)
- User authentication / multi-tenancy

---

## Tech Stack

### Frontend (SPA — Single HTML entry point)

| Category | Choice | Notes |
|---|---|---|
| **Framework** | React (latest) | Functional components only |
| **Build** | Vite | Fast HMR, optimized builds |
| **Styling** | Tailwind CSS | Utility-first, custom theme |
| **Charts** | ECharts (via echarts-for-react) | Better perf & chart variety than Recharts |
| **Tables** | AG Grid Community | For tabular data views |
| **State** | Zustand | Lightweight, no boilerplate |
| **Data fetching** | TanStack Query (React Query) | Cache, refetch, loading states |
| **Forms** | React Hook Form + Zod | Validation (for future config) |
| **Animation** | Framer Motion | Micro-interactions, page transitions |
| **i18n** | react-i18next | German default |
| **Date/Time** | DateTime INTL (native) | No moment.js / dayjs needed |
| **Routing** | React Router v7 | Dashboard ↔ Picker navigation |

### Backend (Phase 2 — not yet implemented)

| Category | Choice |
|---|---|
| **API** | FastAPI (Python) |
| **Database** | PostgreSQL |
| **Protocol** | REST (no GraphQL, no gRPC) |

### Hosting (planned)

| Component | Target |
|---|---|
| **Frontend** | Cloudflare Pages or static from VPS |
| **Backend** | Hetzner VPS (Docker + Coolify) |
| **Database** | PostgreSQL on same VPS |

---

## Project Structure

```
bits-und-baer-dashboard/
├── public/
│   └── favicon.svg
├── src/
│   ├── main.tsx                    # Entry point
│   ├── App.tsx                     # Router setup
│   ├── assets/                     # Static assets (logos, images)
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppShell.tsx        # Main layout wrapper
│   │   │   ├── Header.tsx          # Top bar with "Dashboard" title + actions
│   │   │   └── EmptyState.tsx      # Empty dashboard placeholder
│   │   ├── dashboard/
│   │   │   ├── DashboardView.tsx   # Main dashboard page
│   │   │   ├── KpiCard.tsx         # Single KPI widget
│   │   │   ├── KpiRow.tsx          # KPI cards container
│   │   │   ├── ChartCard.tsx       # Chart widget wrapper
│   │   │   └── ChartGrid.tsx       # Responsive chart grid
│   │   ├── picker/
│   │   │   ├── PickerView.tsx      # Template browser page
│   │   │   ├── TemplateCard.tsx    # Single template card
│   │   │   ├── FilterBar.tsx       # Filter dropdowns + search
│   │   │   └── TemplateGrid.tsx    # 3-col template grid
│   │   └── charts/
│   │       ├── RevenueChart.tsx    # Individual chart components
│   │       ├── CashflowChart.tsx
│   │       ├── CustomerDonut.tsx
│   │       ├── SalesMap.tsx
│   │       ├── ProductBar.tsx
│   │       ├── MonthlySalesBar.tsx
│   │       ├── HoursArea.tsx
│   │       └── index.ts           # Chart registry export
│   ├── data/
│   │   ├── provider.ts            # DataProvider interface
│   │   ├── mock/                   # Mock data files
│   │   │   ├── kpis.ts
│   │   │   ├── revenue.ts
│   │   │   ├── customers.ts
│   │   │   ├── products.ts
│   │   │   ├── hours.ts
│   │   │   └── cashflow.ts
│   │   └── types.ts               # Shared data types
│   ├── store/
│   │   └── dashboardStore.ts      # Zustand store (layout, active widgets)
│   ├── i18n/
│   │   ├── config.ts
│   │   ├── de.json
│   │   └── en.json
│   ├── lib/
│   │   ├── formatters.ts          # CHF formatting, date helpers
│   │   └── constants.ts           # Theme colors, breakpoints
│   └── hooks/
│       ├── useDashboard.ts        # Dashboard state hook
│       └── useTemplates.ts        # Template catalog hook
├── index.html
├── tailwind.config.ts
├── vite.config.ts
├── tsconfig.json
├── package.json
├── SPEC.md                         # This file
└── README.md
```

---

## Views

### 1. Dashboard View (`/`)

**Layout:**

```
┌─────────────────────────────────────────────────┐
│  Dashboard                  [+ Neuer Chart]  ⋮  │
├─────────────────────────────────────────────────┤
│                                                   │
│  ┌─KPI─┐ ┌─KPI─┐ ┌─KPI─┐ ┌─KPI─┐ ┌─KPI─┐      │
│  │Sales│ │ CLV │ │Prod.│ │Work │ │Bill │      │
│  └─────┘ └─────┘ └─────┘ └─────┘ └─────┘      │
│                                                   │
│  ┌──── Chart (half) ────┐ ┌──── Chart (half) ──┐ │
│  │ Map: Sales by Country│ │ Donut: by Customer  │ │
│  └──────────────────────┘ └─────────────────────┘ │
│                                                   │
│  ┌── Chart (⅓) ──┐ ┌── Chart (⅓) ──┐ ┌── (⅓) ─┐ │
│  │ By Product     │ │ Monthly Sales  │ │ Hours  │ │
│  └────────────────┘ └────────────────┘ └────────┘ │
└─────────────────────────────────────────────────┘
```

**KPI Card:**
- Icon (top-left, colored background)
- Label (uppercase, small, muted)
- Value (large, bold, tabular-nums)
- Subtitle (mono font, muted)
- Trend badge (green up / red down with arrow + percentage)
- Remove button (appears on hover, top-right)

**Chart Widget:**
- Title + info icon
- Subtitle with date range (mono)
- Chart content area
- Remove button (appears on hover)

**Grid rules:**
- `half` widgets: 2 per row (50/50)
- `third` widgets: 3 per row (33/33/33)
- Responsive: 2-col → 1-col on mobile
- Charts render in insertion order (no drag & drop yet)

**Empty state:** Icon, message "Noch keine Charts im Dashboard", CTA button "Chart hinzufügen"

### 2. Template Picker View (`/templates`)

Navigated to via "Neuer Chart" button. Full page — NOT a modal.

**Layout:**

```
┌─────────────────────────────────────────────────┐
│  Chart Templates              [← Zurück]  ⋮     │
│  12 Templates · 8 kostenlos                      │
├─────────────────────────────────────────────────┤
│                                                   │
│  [Search...] [bexio Modul ▾] [Visualisierung ▾]  │
│                                                   │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐         │
│  │ 📊 Title │ │ 📊 Title │ │ 📊 Title │         │
│  │ [Add]    │ │ [PRO]    │ │ [NEW]    │         │
│  │ desc...  │ │ [Upgrade]│ │ [Add]    │         │
│  └──────────┘ └──────────┘ └──────────┘         │
│  ... more rows ...                                │
└─────────────────────────────────────────────────┘
```

**Template Card:**
- Icon (in colored circle, green for free, purple for Pro)
- Title (bold)
- Badge: `PRO` (purple-pink gradient), `NEW` (green-blue gradient), or none
- Action button: `Add` (free, not yet added), `Upgrade` (Pro), `Hinzugefügt` (already active)
- Description text with "mehr…" / "weniger" toggle if > 100 chars
- Hover: border accent color, subtle shadow

**Filters:**
- Search input (full-text across title + description)
- bexio Modul: Alle, Buchhaltung, Verkauf, Kontakte, Projekte
- Visualisierung: Alle, Bar, Line, Area, Donut, Stacked Bar, Grouped Bar, Map

**Empty filter state:** Filter icon + "Keine Templates für diese Filterauswahl."

---

## Data Model

### Dashboard Layout (Zustand Store)

```typescript
interface WidgetLayout {
  id: string;         // unique instance id
  templateId: string; // reference to template catalog
  order: number;      // insertion order (used as fallback)
  size: 'kpi' | 'half' | 'third' | 'full';
  // react-grid-layout position (lg breakpoint, 12-col grid)
  x: number;
  y: number;
  w: number;
  h: number;
}

interface DashboardState {
  widgets: WidgetLayout[];
  addWidget: (templateId: string) => void;
  removeWidget: (id: string) => void;
  reorderWidgets: (ids: string[]) => void;
  updateLayout: (layout: Array<{ i: string; x: number; y: number; w: number; h: number }>) => void;
}
```

**Grid defaults (12-col, rowHeight=60px):**

| Size    | w  | h | px height |
|---------|-----|---|-----------|
| `kpi`   | 2   | 4 | ~264px    |
| `half`  | 6   | 7 | ~468px    |
| `third` | 4   | 7 | ~468px    |
| `full`  | 12  | 7 | ~468px    |

**Drag & Drop / Resize:** Implemented via `react-grid-layout` (ResponsiveGridLayout).
- Drag handle: card header (title row)
- Resize handle: bottom-right corner, visible on hover
- Layout persisted in Zustand store (localStorage key: `bits-baer-dashboard-v2`)
- Responsive: `lg=12 cols (≥1200px)`, `md=6 cols (≥768px)`, `sm=1 col`
- ECharts instances auto-resize via `window.resize` event on `onResizeStop`

### Template Catalog

```typescript
interface ChartTemplate {
  id: string;
  title: string;
  description: string;
  icon: string;             // lucide icon name
  category: string;         // "Umsatz & Erlöse", "Cashflow", etc.
  module: BexioModule;      // "Buchhaltung" | "Verkauf" | "Kontakte" | "Projekte"
  vizType: VizType;         // "bar" | "line" | "area" | "donut" | "map" | ...
  size: 'kpi' | 'half' | 'third' | 'full';
  tier: 'free' | 'pro';
  badge?: 'new' | 'pro';
  dataSource: string;       // DataProvider method name
}
```

### DataProvider Interface

```typescript
interface DataProvider {
  // KPIs
  getNetSales(period: DateRange): Promise<KpiValue>;
  getCustomerLTV(period: DateRange): Promise<KpiValue>;
  getTotalProducts(period: DateRange): Promise<KpiValue>;
  getWorkedHours(period: DateRange): Promise<KpiValue>;
  getBilledHours(period: DateRange): Promise<KpiValue>;

  // Charts
  getRevenueByMonth(period: DateRange): Promise<TimeSeriesData[]>;
  getSalesByCountry(period: DateRange): Promise<GeoData[]>;
  getSalesByCustomer(period: DateRange): Promise<CategoryData[]>;
  getSalesByProduct(period: DateRange): Promise<CategoryData[]>;
  getMonthlySalesByCustomer(period: DateRange): Promise<StackedTimeSeriesData[]>;
  getHoursByProject(period: DateRange): Promise<StackedTimeSeriesData[]>;
}

// Phase 1: MockDataProvider implements DataProvider
// Phase 3: BexioDataProvider implements DataProvider
```

---

## Design System

### Typography

- **Display / Headings:** Plus Jakarta Sans (weight 700, 800)
- **Body:** Plus Jakarta Sans (weight 400, 500, 600)
- **Mono / Numbers:** JetBrains Mono (for KPI values, axis labels, dates)

### Color Palette

```
Primary Accent:    #2DD4A8 (mint/teal)
Accent Dark:       #1DB88E
Accent Light:      #ECFDF5

Background:        #F8F9FC
Surface:           #FFFFFF
Border:            #E8ECF4

Text Primary:      #0F1729 (dark navy)
Text Secondary:    #64748B
Text Muted:        #94A3B8

Chart Palette:     #4EB987, #22C55E, #4ADE80, #86EFAC, #BBF7D0, #FDE047, #F59E0B, #EF4444, #DC2626, #92400E
                   (teal-green → green → light green → mint → pale green → yellow → amber → red → dark red → brown)
                   Rule: always sort data by value descending, then assign colors in this order.
                   The largest bar/segment always gets #4EB987; smallest gets #92400E.
                   For multi-series charts, sort series by their total and assign accordingly.

Pro Badge:         gradient(135deg, #8B5CF6, #EC4899)
New Badge:         gradient(135deg, #2DD4A8, #3B82F6)

Trend Up:          #2DD4A8
Trend Down:        #EF4444
```

### Tailwind Config Additions

Extend the default config with custom colors, fonts, and animations:
- `fadeUp` animation for staggered card reveals
- `fadeIn` for hover elements
- Custom shadow scale (`shadow-card`, `shadow-card-hover`)
- Font family tokens (`font-display`, `font-mono`)

### Component Patterns

- Cards: `rounded-xl border border-border bg-surface shadow-card hover:shadow-card-hover transition-all`
- Buttons (Primary): Accent gradient, white text, subtle shadow, hover lift
- Buttons (Secondary): Border + text color, transparent bg, fill on hover
- Badges: Gradient background, uppercase, extra-small text, rounded-md
- Inputs: Border, rounded-lg, accent focus ring
- Tooltips: Dark navy background, white text, rounded-lg

---

## Coding Conventions

- **Language in code:** English only — all class names, function names, variable names, comments in English
- **UI language:** German (default), with i18n keys for all user-facing strings
- **Components:** Functional components only (no class components)
- **TypeScript:** Strict mode, no `any`
- **File naming:** PascalCase for components (`KpiCard.tsx`), camelCase for utils (`formatters.ts`)
- **Exports:** Named exports for components, default export only for pages
- **State:** Zustand for global dashboard state, local `useState` for UI-only state
- **Data fetching:** TanStack Query with mock provider (cache-first, 5min stale time)
- **Formatting:** CHF with `Intl.NumberFormat('de-CH', { style: 'currency', currency: 'CHF' })`
- **No unused dependencies:** Only install what's actually imported

---

## Mock Data Guidelines

All mock data should feel realistic for a Swiss KMU:

- Currency: CHF (not USD)
- Company names: Swiss-sounding (e.g., "Müller Haustechnik AG", "Alpina Consulting GmbH")
- Date format: DD.MM.YYYY (Swiss German convention)
- Number format: Swiss (1'234.56 with apostrophe as thousands separator)
- Typical revenue range: CHF 500k – 5M annual (10-50 employee KMU)
- Typical customer count: 20-100
- Chart data should show realistic patterns (seasonality, growth, some months negative)

---

## Implementation Order

Suggested sequence for Claude Code prompts:

### Step 1: Project Scaffold
- Vite + React + TypeScript setup
- Tailwind configuration with custom theme
- Folder structure as specified
- Router with `/` and `/templates` routes
- AppShell layout component
- Install all dependencies

### Step 2: Design System Foundation
- Tailwind theme tokens (colors, fonts, shadows, animations)
- Google Fonts loading (Plus Jakarta Sans, JetBrains Mono)
- Base components: Card wrapper, Badge, Button (primary/secondary), FilterSelect

### Step 3: Dashboard View — KPIs
- KpiCard component with icon, value, trend, hover effects
- KpiRow responsive container
- Mock KPI data
- Zustand store (addWidget, removeWidget)

### Step 4: Dashboard View — Charts
- ChartCard wrapper component
- Individual chart components (start with 3: ProductBar, CustomerDonut, MonthlySalesBar)
- ChartGrid with responsive 2-col / 3-col layout
- ECharts setup and theming

### Step 5: Template Picker View
- PickerView page
- TemplateCard component (badges, tiers, expand/collapse description)
- FilterBar with search + dropdowns
- TemplateGrid
- Navigation: Dashboard ↔ Picker

### Step 6: Integration & Polish
- Wire picker "Add" → dashboard store → new widget appears
- Wire dashboard "Remove" → store update → widget gone
- Empty states
- Page transition animations (Framer Motion)
- Responsive breakpoints testing

### Step 7: Additional Charts
- WorldMap (SVG-based or ECharts geo)
- HoursArea chart
- SalesMap
- Any remaining templates

### Step 8: DataProvider Interface
- Define TypeScript interfaces
- MockDataProvider class
- Wire all charts through TanStack Query + DataProvider
- Loading skeletons

---

## Reference Mockups

Two mockup images are provided as design reference:

1. **Dashboard View** — Shows: 5 KPI cards in a row, 2-column chart row (Map + Donut), 3-column chart row (Product bars, Monthly stacked bars, Hours area). Green accent color, "Neuer Chart" button top-right, clean white cards on light gray background.

2. **Picker View** — Shows: 4 filter dropdowns (bexio Module, Branchen, Visualisierungen, Masseinheiten), 3-column grid of template cards with icon + title + "Add"/"Upgrade" button + description text. "Zurück" button top-right. Pro badge (red) and New badge (green) on select cards.

---

## Future Phases

### Phase 2: Backend
- FastAPI project setup
- PostgreSQL schema (users, dashboards, widget_layouts, cached_data)
- REST endpoints: GET/POST/DELETE /widgets, GET /data/{chart-type}
- DataProvider server-side implementation
- Docker + Coolify deployment on Hetzner VPS

### Phase 3: Bexio Integration
- Bexio OAuth 2.0 flow (authorization code grant)
- Token storage (encrypted in PostgreSQL)
- Automatic token refresh
- Bexio API data sync (periodic background job)
- BexioDataProvider implementation
- Bexio Marketplace listing

### Future Features
- Drag & Drop + Resize (react-grid-layout, extend WidgetLayout with x/y/w/h)
- Chart configuration (timeframe, filters, comparison periods)
- PDF export of dashboard
- Scheduled email reports
- Multi-dashboard support
- Team sharing / permissions
