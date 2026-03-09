import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronRight, Trash2 } from 'lucide-react';
import bxLogo from '../../assets/bx-logo.jpg';
import { CHART_COLORS } from '../../lib/formatters';
import { useDashboardStore } from '../../store/dashboardStore';
import { getTemplateById } from '../../data/templates';

// vizTypes where Vorjahresvergleich toggle is hidden
const YOY_HIDDEN_VIZ_TYPES = new Set(['donut', 'pie']);

export interface DataSeries {
  id: string;
  title: string;
  description: string;
  color: string;
}

interface SeriesAccordionProps {
  series: DataSeries[];
  widgetId: string;
}

type TabId = 'build' | 'view' | 'brand';
const TABS: { id: TabId; label: string }[] = [
  { id: 'build', label: 'Build' },
  { id: 'view',  label: 'View'  },
  { id: 'brand', label: 'Brand' },
];

export function SeriesAccordion({ series, widgetId }: SeriesAccordionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(series[0]?.id ?? null);
  const setWidgetColor = useDashboardStore((s) => s.setWidgetColor);
  const storedColor = useDashboardStore((s) => s.widgetColors[widgetId]);

  // Local color state per series id
  const [localColors, setLocalColors] = useState<Record<string, string>>(() =>
    Object.fromEntries(series.map((s) => [s.id, s.color]))
  );

  // Sync stored color back when panel re-opens
  useEffect(() => {
    if (storedColor && series[0]) {
      setLocalColors((prev) => ({ ...prev, [series[0].id]: storedColor }));
    }
  }, [storedColor, series]);

  function handleColorChange(seriesId: string, color: string) {
    setLocalColors((prev) => ({ ...prev, [seriesId]: color }));
    setWidgetColor(widgetId, color);
  }

  return (
    <div className="flex flex-col gap-2">
      {series.map((s) => (
        <SeriesItem
          key={s.id}
          series={{ ...s, color: localColors[s.id] ?? s.color }}
          isOpen={expandedId === s.id}
          onToggle={() => setExpandedId(expandedId === s.id ? null : s.id)}
          onColorChange={(color) => handleColorChange(s.id, color)}
          widgetId={widgetId}
        />
      ))}
    </div>
  );
}

// ─── Tab content ──────────────────────────────────────────────────────────────

function BuildContent() {
  return (
    <div className="flex flex-col gap-3">
      <TabSubtitle>Aufbau der Auswertung</TabSubtitle>
      <SelectField label="Messung (X-Achse)" value="RE Netto" />
      <SelectField label="Aggregation"        value="Summe"   />
      <SelectField label="Dimension (Y-Achse)" value="Kontaktname"   />
      <SelectField label="Filter"              value="Keine Auswahl" />
    </div>
  );
}

function ViewContent({ widgetId }: { widgetId: string }) {
  const showYoy    = useDashboardStore((s) => s.widgetYoy[widgetId] ?? false);
  const toggleYoy  = useDashboardStore((s) => s.toggleWidgetYoy);
  const templateId = useDashboardStore((s) => s.widgets.find((w) => w.id === widgetId)?.templateId);
  const supportsYoy = !YOY_HIDDEN_VIZ_TYPES.has(getTemplateById(templateId ?? '')?.vizType ?? '');

  return (
    <div className="flex flex-col gap-3">
      <TabSubtitle>Ansicht der Daten</TabSubtitle>
      <SelectField label="Visualisierung" value="Liniendiagramm"                         />
      <SelectField label="Zeitraum"       value="Letztes Jahr (01.01.2025 – 31.12.2025)" />
      <SelectField label="Aufschlüsseln nach" value="Keine Auswahl" />
      {supportsYoy && (
        <ToggleField label="Vorjahresvergleich" checked={showYoy} onChange={() => toggleYoy(widgetId)} />
      )}
      <SelectField label="Referenzlinien"     value="Keine Auswahl" />
    </div>
  );
}

function BrandContent({ color, onColorChange }: { color: string; onColorChange: (c: string) => void }) {
  return (
    <div className="flex flex-col gap-3">
      <TabSubtitle>Anpassung an CI</TabSubtitle>
      <ColorField  label="Farbe"       currentColor={color} onColorChange={onColorChange} />
      <SelectField label="Hintergrund" value="Weiss" />
      <ToggleField label="Rahmen anzeigen" />
    </div>
  );
}

// ─── Field primitives ─────────────────────────────────────────────────────────

function TabSubtitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs mb-1" style={{ color: '#94A3B8' }}>{children}</p>
  );
}


const fieldLabelStyle: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 500,
  color: '#94A3B8',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

function SelectField({ label, value }: { label: string; value: string }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div className="flex flex-col gap-1">
      <label style={fieldLabelStyle}>{label}</label>
      <div
        className="flex items-center justify-between rounded-lg border text-sm transition-colors"
        style={{
          padding: '10px 14px',
          borderColor: hovered ? '#2DD4A8' : '#E8ECF4',
          backgroundColor: '#F8FAFC',
          color: '#0F1729',
          cursor: 'default',
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <span className="truncate">{value}</span>
        <ChevronDown className="w-3.5 h-3.5 flex-shrink-0 ml-2" style={{ color: '#94A3B8' }} />
      </div>
    </div>
  );
}

function ToggleField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked?: boolean;
  onChange?: () => void;
}) {
  const isOn = checked ?? false;
  return (
    <div
      className="flex items-center justify-between py-0.5"
      onClick={onChange}
      style={{ cursor: onChange ? 'pointer' : 'default' }}
    >
      <span className="text-sm" style={{ color: '#0F1729' }}>{label}</span>
      <div
        className="w-9 h-5 rounded-full flex-shrink-0 transition-colors duration-200"
        style={{ backgroundColor: isOn ? '#2DD4A8' : '#E8ECF4' }}
      >
        <div
          className="w-4 h-4 rounded-full bg-white mt-0.5 shadow-sm transition-all duration-200"
          style={{ marginLeft: isOn ? 18 : 2 }}
        />
      </div>
    </div>
  );
}

function ColorField({
  label,
  currentColor,
  onColorChange,
}: {
  label: string;
  currentColor: string;
  onColorChange: (c: string) => void;
}) {
  const [showPicker, setShowPicker] = useState(false);
  const [hexInput, setHexInput] = useState(currentColor);
  const triggerRef = useRef<HTMLDivElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const [pickerPos, setPickerPos] = useState({ top: 0, left: 0, width: 0 });

  useEffect(() => { setHexInput(currentColor); }, [currentColor]);

  function openPicker() {
    if (!triggerRef.current) return;
    const r = triggerRef.current.getBoundingClientRect();
    setPickerPos({ top: r.bottom + 6, left: r.left, width: r.width });
    setShowPicker(true);
  }

  useEffect(() => {
    if (!showPicker) return;
    function handlePointerDown(e: PointerEvent) {
      if (
        pickerRef.current && !pickerRef.current.contains(e.target as Node) &&
        triggerRef.current && !triggerRef.current.contains(e.target as Node)
      ) {
        setShowPicker(false);
      }
    }
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [showPicker]);

  function selectColor(c: string) {
    setHexInput(c);
    onColorChange(c);
    setShowPicker(false);
  }

  function commitHex() {
    const trimmed = hexInput.trim();
    if (/^#[0-9A-Fa-f]{6}$/.test(trimmed)) {
      onColorChange(trimmed);
    } else {
      setHexInput(currentColor);
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <label style={fieldLabelStyle}>{label}</label>
      <div
        ref={triggerRef}
        className="flex items-center gap-2 rounded-lg border text-sm cursor-pointer transition-colors"
        style={{
          padding: '10px 14px',
          borderColor: showPicker ? '#2DD4A8' : '#E8ECF4',
          backgroundColor: '#F8FAFC',
        }}
        onClick={openPicker}
      >
        <div className="w-4 h-4 rounded flex-shrink-0" style={{ backgroundColor: currentColor }} />
        <span style={{ color: '#0F1729' }}>{currentColor.toUpperCase()}</span>
        <ChevronDown className="w-3.5 h-3.5 flex-shrink-0 ml-auto" style={{ color: '#94A3B8' }} />
      </div>

      {showPicker && createPortal(
        <div
          ref={pickerRef}
          className="fixed bg-white rounded-xl border p-3"
          style={{
            top: pickerPos.top,
            left: pickerPos.left,
            width: Math.max(pickerPos.width, 200),
            borderColor: '#E8ECF4',
            boxShadow: '0 8px 24px rgba(15,23,41,0.14)',
            zIndex: 10002,
          }}
        >
          {/* Swatches: 5 per row */}
          <div className="grid grid-cols-5 gap-2 mb-3">
            {CHART_COLORS.map((c) => {
              const isSelected = c.toLowerCase() === currentColor.toLowerCase();
              return (
                <button
                  key={c}
                  onClick={() => selectColor(c)}
                  className="w-full aspect-square rounded-lg flex items-center justify-center transition-transform hover:scale-110"
                  style={{
                    backgroundColor: c,
                    outline: isSelected ? '2px solid #0F1729' : '2px solid transparent',
                    outlineOffset: 2,
                  }}
                  title={c}
                >
                  {isSelected && (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M2 6l3 3 5-5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>

          {/* Hex input */}
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded flex-shrink-0" style={{ backgroundColor: currentColor, border: '1px solid #E8ECF4' }} />
            <input
              type="text"
              value={hexInput}
              onChange={(e) => setHexInput(e.target.value)}
              onBlur={commitHex}
              onKeyDown={(e) => { if (e.key === 'Enter') commitHex(); }}
              className="flex-1 text-xs rounded-lg border px-2.5 py-1.5 font-mono"
              style={{ borderColor: '#E8ECF4', color: '#0F1729', outline: 'none', backgroundColor: '#F8FAFC' }}
              placeholder="#4EB987"
              maxLength={7}
            />
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

function SeriesItem({
  series,
  isOpen,
  onToggle,
  onColorChange,
  widgetId,
}: {
  series: DataSeries;
  isOpen: boolean;
  onToggle: () => void;
  onColorChange: (color: string) => void;
  widgetId: string;
}) {
  const [activeTab, setActiveTab] = useState<TabId>('build');

  return (
    <div
      className="rounded-lg border overflow-hidden"
      style={{ borderColor: '#E8ECF4', borderLeft: `3px solid ${series.color}` }}
    >
      {/* Header row — always visible */}
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 px-3 py-3 text-left hover:bg-slate-50 transition-colors"
      >
        <img src={bxLogo} alt="Bexio" width={32} height={32} style={{ borderRadius: 8, flexShrink: 0 }} />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate" style={{ color: '#0F1729' }}>
            {series.title}
          </p>
          <p className="text-xs truncate mt-0.5" style={{ color: '#94A3B8' }}>
            {series.description}
          </p>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 90 : 0 }}
          transition={{ duration: 0.18, ease: 'easeInOut' }}
          className="flex-shrink-0"
        >
          <ChevronRight className="w-4 h-4" style={{ color: '#94A3B8' }} />
        </motion.div>
      </button>

      {/* Expanded body */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ borderTop: '1px solid #E8ECF4' }}>

              {/* Inner tab bar */}
              <div className="flex border-b" style={{ borderColor: '#E8ECF4' }}>
                {TABS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className="flex-1 relative py-2.5 text-xs font-semibold transition-colors hover:bg-slate-50"
                      style={{ color: isActive ? '#0F1729' : '#94A3B8' }}
                    >
                      {tab.label}
                      {isActive && (
                        <span
                          className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full"
                          style={{ backgroundColor: '#0F1729' }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Tab content */}
              <div className="px-4 py-4">
                {activeTab === 'build' && <BuildContent />}
                {activeTab === 'view'  && <ViewContent widgetId={widgetId} />}
                {activeTab === 'brand' && <BrandContent color={series.color} onColorChange={onColorChange} />}
              </div>

              {/* Delete link */}
              <div className="px-4 pb-4 flex justify-end">
                <button
                  className="flex items-center gap-1 text-xs hover:opacity-70 transition-opacity"
                  style={{ color: '#EF4444' }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Datenreihe löschen
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
