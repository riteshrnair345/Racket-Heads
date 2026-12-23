'use client';

import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Every admin pop-up. Built on the browser's own <dialog>: Escape closes it, focus stays inside, the page
 * behind can't be used. Only the middle scrolls, so the title stays put and the scrollbar never pokes
 * out of the rounded corners.
 */
export default function Dialog({ title, note, onClose, children, footer, wide = false, clickAwayCloses = true }: {
  title: string;
  note?: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  wide?: boolean;
  /** off for forms, so a stray click doesn't throw away what was typed */
  clickAwayCloses?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => { root.style.overflow = before; el?.close(); };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      data-lenis-prevent
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onMouseDown={(e) => { if (clickAwayCloses && e.target === ref.current) onClose(); }}
      className={`rh-admin m-auto p-0 w-[calc(100%-2rem)] ${wide ? 'max-w-2xl' : 'max-w-lg'} max-h-[calc(100dvh-2rem)] bg-transparent text-slate-900 backdrop:bg-[#140B26]/60`}
    >
      <div className="flex flex-col max-h-[calc(100dvh-2rem)] bg-white rounded-2xl overflow-hidden">
        <header className="shrink-0 flex items-start justify-between gap-4 px-5 sm:px-6 pt-5 pb-4 border-b border-slate-200">
          <div className="min-w-0">
            <h2 id={titleId} className="rh-title text-2xl leading-tight text-[#24134A]">{title}</h2>
            {note && <div className="text-sm text-slate-600 mt-1">{note}</div>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="shrink-0 -mr-2 -mt-1 w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-[#24134A] hover:bg-slate-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </header>
        <div className="min-h-0 overflow-y-auto overscroll-contain px-5 sm:px-6 py-5 [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent]">{children}</div>
        {footer && <footer className="shrink-0 px-5 sm:px-6 py-4 border-t border-slate-200 flex justify-end gap-2.5">{footer}</footer>}
      </div>
    </dialog>
  );
}

export const primaryButton = 'h-11 px-5 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#3B2470] hover:bg-[#24134A] text-white text-[15px] font-semibold transition-colors disabled:opacity-60';
export const plainButton = 'h-11 px-5 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[#3B2470] text-[15px] font-semibold transition-colors disabled:opacity-60';
export const inputStyle = 'w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-base sm:text-[15px] text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-[#3B2470] focus:ring-2 focus:ring-[#3B2470]/15';

export function Field({ label, help, children }: { label: string; help?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-slate-700 mb-1.5">{label}</span>
      {children}
      {help && <span className="block text-[13px] text-slate-500 mt-1.5">{help}</span>}
    </label>
  );
}

export function Switch({ on, onChange, label, disabled }: { on: boolean; onChange: () => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={onChange}
      className={`relative shrink-0 w-11 h-6 rounded-full transition-colors disabled:opacity-60 after:absolute after:-inset-2.5 ${on ? 'bg-[#3B2470]' : 'bg-slate-300'}`}>
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${on ? 'translate-x-5' : ''}`} />
    </button>
  );
}
