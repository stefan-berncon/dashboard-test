# Dashboard Project — Claude Instructions

## Repo Layout
```
dashboard_test/
├── frontend/   Vite + React (port 5173+)
├── backend/    FastAPI + SQLite (port 8000)
├── SPEC.md
└── BACKEND-SPEC.md
```

## How to Run
- Frontend: `cd frontend && npm run dev`
- Backend:  `cd backend && .venv/Scripts/uvicorn app.main:app --reload --port 8000`
- Seed DB:  `cd backend && PYTHONIOENCODING=utf-8 .venv/Scripts/python seed.py`

## Widget Action Bar (`WidgetActions.tsx`)
Every chart and KPI card has three hover-revealed icon buttons (top-right):
- **Pencil** — edit placeholder (no functionality)
- **Trash2** — removes the widget from the dashboard
- **MoreVertical** — opens a dropdown with:
  | Icon | Label | Wired? |
  |------|-------|--------|
  | Star | Zu Favoriten hinzufügen | placeholder |
  | Copy | Chart duplizieren | ✓ duplicates widget |
  | Globe | Chart im Web teilen | placeholder |
  | Image | Als PNG exportieren | placeholder |
  | EyeOff | Transparenz | placeholder |
  | RefreshCw | Refresh Chart | placeholder |

## Edit Panel (`EditPanel.tsx`)
Slide-in side panel triggered by the Pencil icon on any widget.
- Rendered via `createPortal` to `document.body` (z-index 10000/10001)
- Framer Motion: overlay fades in, panel springs in from `x: '100%'`
- `AnimatePresence` handles exit animation on close
- Semi-transparent overlay (`rgba(15,23,41,0.3)`) closes panel on click
- Width: 400px fixed; header shows chart title + X close button
- `WidgetActions` owns `editOpen` state; receives `title` + `color` props to forward to panel
- Chart cards pass `CHART_COLORS[0]` (`#4EB987`) as color; KPI cards pass `#2DD4A8`
- Body: "Datenreihen" section label + `SeriesAccordion` (no tabs)

## Series Accordion (`SeriesAccordion.tsx`)
Accordion list inside the Edit Panel showing data series configuration.
- `DataSeries` interface: `{ id, title, description, color }`
- One dummy series per widget: title = chart title, description = "Liniendiagramm · CHF"
- Collapsed row: `BarChart3` icon (in series color) + bold title + muted description + rotating ChevronRight
- Left border `3px solid color` spans full height (collapsed + expanded)
- First item expanded by default
- Only one item open at a time; height animated with Framer Motion `AnimatePresence`
- Expanded body: Build / View / Brand tabs (dark underline on active) + tab content + delete link
- Tab content has `Divider` between field groups and styled field primitives:
  - `SelectField`: 11px uppercase muted label, py-3/px-4 padding, border turns `#2DD4A8` on hover
  - `ToggleField`: decorative pill toggle
  - `ColorField`: colored swatch + hex value
- Delete: `Trash2` icon + "Datenreihe löschen", red, right-aligned, no border
- Below accordion: dashed "+ Datenreihe hinzufügen" button (accent color, full width, placeholder)

## Donut Chart Standard (`DonutChart.tsx`)
All donut/pie charts MUST use `<DonutChart>` from `src/components/charts/DonutChart.tsx`.
Never use ECharts native legend for donut charts.

**Layout**: donut left 42% | HTML legend table right 58%

**Legend columns** (CSS grid: `10px 1fr auto auto`):
1. `●` color dot (8px circle)
2. Name — left-aligned, truncated with CSS ellipsis
3. CHF value — right-aligned, tabular nums, format: `CHF 218'600`
4. Percentage — right-aligned, tabular nums, e.g. `19.1%`

**"Andere" grouping**: top `maxVisible` (default 5) entries shown individually;
remaining items summed into a single "Andere" row (color `#CBD5E1`).

**Props**: `data: CategoryData[]`, `palette?: string[]`, `maxVisible?: number`

**To add a new donut chart**: create a thin wrapper that calls `<DonutChart data={...} palette={...} />`.
`CustomerDonut` is the reference implementation.

## Key Conventions
- Tailwind v4 — no tailwind.config.js, use CSS variables for custom tokens
- Icons: lucide-react only
- Colors: `#0F1729` dark, `#94A3B8` muted, `#2DD4A8` accent, `#E8ECF4` border
- No-drag zones: add `no-drag cursor-default` class to prevent react-grid-layout grabbing interactive elements
- All card widgets need a `group` class on the outer div for hover-reveal to work
- Dropdown z-index: 9999 (portal on body, above all grid stacking contexts)
- Edit panel z-index: overlay 10000, panel 10001
