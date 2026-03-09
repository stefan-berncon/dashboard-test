import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Copy, EyeOff, Globe, Image, MoreVertical, Pencil, RefreshCw, Star, Trash2 } from 'lucide-react';
import html2canvas from 'html2canvas';
import * as echarts from 'echarts';
import { useDashboardStore } from '../../store/dashboardStore';
import { EditPanel } from './EditPanel';

interface WidgetActionsProps {
  widgetId: string;
  title: string;
  color: string;
  onRemove: () => void;
}

export function WidgetActions({ widgetId, title, color, onRemove }: WidgetActionsProps) {
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const duplicateWidget = useDashboardStore((s) => s.duplicateWidget);

  function openMenu() {
    if (!triggerRef.current) return;
    const r = triggerRef.current.getBoundingClientRect();
    setMenuPos({ top: r.bottom + 4, left: r.right });
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(e: PointerEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  const btnBase = 'no-drag cursor-default p-1 rounded-md transition-colors';

  async function handleExport() {
    setOpen(false);
    await new Promise((r) => setTimeout(r, 80));

    const card = document.querySelector<HTMLElement>(`[data-export-card="${widgetId}"]`);
    if (!card) return;

    // Step 1: Snapshot every ECharts instance in the live card before cloning
    const echartsSnapshots = new Map<number, string>();
    const liveEchartsContainers = card.querySelectorAll<HTMLElement>('[_echarts_instance_]');
    liveEchartsContainers.forEach((el, i) => {
      const instance = echarts.getInstanceByDom(el);
      if (instance) {
        echartsSnapshots.set(i, instance.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: '#fff' }));
      }
    });

    // Step 2: Clone into a hidden offscreen container
    const container = document.createElement('div');
    container.style.cssText = 'position:fixed;top:-9999px;left:-9999px;pointer-events:none;';
    const clone = card.cloneNode(true) as HTMLElement;
    clone.style.boxShadow = 'none';
    clone.style.width = `${card.offsetWidth}px`;
    clone.style.height = `${card.offsetHeight}px`;
    container.appendChild(clone);
    document.body.appendChild(container);

    // Step 3: Remove action buttons from clone
    clone.querySelectorAll('[data-no-export]').forEach((el) => el.remove());

    // Step 4: Replace each ECharts canvas in the clone with a plain <img>
    // so html2canvas can render it (html2canvas struggles with <canvas>)
    clone.querySelectorAll<HTMLElement>('[_echarts_instance_]').forEach((el, i) => {
      const dataUrl = echartsSnapshots.get(i);
      if (!dataUrl) return;
      const canvas = el.querySelector('canvas');
      if (!canvas) return;
      const img = document.createElement('img');
      img.src = dataUrl;
      img.style.cssText = `width:${canvas.offsetWidth}px;height:${canvas.offsetHeight}px;display:block;`;
      canvas.replaceWith(img);
    });

    // Step 5: Un-clip all children so text/content isn't cut off
    clone.querySelectorAll<HTMLElement>('*').forEach((el) => {
      el.style.overflow = 'visible';
      el.style.textOverflow = 'clip';
      el.style.webkitLineClamp = 'unset';
    });

    try {
      const canvas = await html2canvas(clone, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        allowTaint: true,
        logging: false,
      });
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${title}.png`;
        a.click();
        URL.revokeObjectURL(url);
      }, 'image/png');
    } finally {
      document.body.removeChild(container);
    }
  }

  return (
    <div data-no-export className="no-drag cursor-default absolute top-2.5 right-2.5 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity z-10">

      {/* Edit — opens side panel */}
      <button onClick={() => setEditOpen(true)} className={`${btnBase} hover:bg-slate-100`} title="Bearbeiten" aria-label="Widget bearbeiten">
        <Pencil className="w-4 h-4" style={{ color: '#94A3B8' }} />
      </button>

      <EditPanel open={editOpen} widgetId={widgetId} title={title} color={color} onClose={() => setEditOpen(false)} />

      {/* Delete */}
      <button onClick={onRemove} className={`${btnBase} hover:bg-red-50`} title="Entfernen" aria-label="Widget entfernen">
        <Trash2 className="w-4 h-4" style={{ color: '#94A3B8' }} />
      </button>

      {/* More — portal dropdown */}
      <button
        ref={triggerRef}
        onClick={openMenu}
        className={`${btnBase} hover:bg-slate-100`}
        title="Mehr Optionen"
        aria-label="Mehr Optionen"
      >
        <MoreVertical className="w-4 h-4" style={{ color: '#94A3B8' }} />
      </button>

      {open && createPortal(
        <div
          ref={menuRef}
          className="fixed rounded-lg border bg-white py-1"
          style={{
            top: menuPos.top,
            left: menuPos.left,
            transform: 'translateX(-100%)',
            borderColor: '#E8ECF4',
            boxShadow: '0 4px 16px rgba(15,23,41,0.12)',
            zIndex: 9999,
            whiteSpace: 'nowrap',
          }}
        >
          <MenuItem icon={Star} label="Zu Favoriten hinzufügen" />
          <MenuItem
            icon={Copy}
            label="Chart duplizieren"
            onClick={() => { duplicateWidget(widgetId); setOpen(false); }}
          />
          <MenuItem icon={Globe} label="Chart im Web teilen" />
          <MenuItem icon={Image} label="Als PNG exportieren" onClick={handleExport} />
          <MenuItem icon={EyeOff} label="Transparenz" />
          <MenuItem icon={RefreshCw} label="Refresh Chart" />
        </div>,
        document.body,
      )}
    </div>
  );
}

function MenuItem({
  icon: Icon,
  label,
  onClick,
}: {
  icon: React.ElementType;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-2.5 px-3 py-1.5 text-sm hover:bg-slate-50 transition-colors"
      style={{ color: '#0F1729' }}
    >
      <Icon className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#64748B' }} />
      {label}
    </button>
  );
}
