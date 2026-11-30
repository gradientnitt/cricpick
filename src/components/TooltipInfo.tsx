import { useState, useRef, useEffect } from 'react';
import { Info } from 'lucide-react';

interface TooltipInfoProps {
  label: string;
  explanation: string;
}

/**
 * Beginner-friendly stat explanation popover.
 * Works via tap/click on mobile and hover/focus on desktop.
 */
export default function TooltipInfo({ label, explanation }: TooltipInfoProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        aria-label={`Explain ${label}`}
        aria-expanded={open}
        className="cp-btn inline-flex items-center justify-center w-5 h-5 rounded text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-emerald-600"
      >
        <Info className="w-3 h-3" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="tooltip"
          className="cp-panel-enter absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-50 w-52 p-2.5 rounded-lg bg-slate-900 text-slate-100 dark:bg-slate-800 dark:text-slate-100 border border-slate-700 shadow-lg text-[11px] leading-relaxed text-left pointer-events-none"
        >
          <p className="font-semibold text-white mb-0.5">{label}</p>
          <p className="text-slate-300">{explanation}</p>
        </div>
      )}
    </div>
  );
}
