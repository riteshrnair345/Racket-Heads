'use client';

import { useEffect, useRef, useState } from 'react';
import { BarChart3, Calendar, Ellipsis, Image as ImageIcon, LayoutDashboard, LogOut, MessageSquare, ScanLine, Users } from 'lucide-react';

export type AdminTab = 'dashboard' | 'scanner' | 'events' | 'gallery' | 'master' | 'feedback' | 'analytics';

const TABS: { id: AdminTab; label: string; Icon: typeof Users }[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'scanner', label: 'Scanner', Icon: ScanLine },
  { id: 'events', label: 'Events', Icon: Calendar },
  { id: 'master', label: 'Players', Icon: Users },
  { id: 'gallery', label: 'Gallery', Icon: ImageIcon },
  { id: 'feedback', label: 'Feedback', Icon: MessageSquare },
  { id: 'analytics', label: 'Analytics', Icon: BarChart3 },
];
const ON_PHONE = 4; // the first four sit in the phone's bottom bar, the rest under "More"

export default function AdminNav({ active, onSelect, onLogout }: { active: AdminTab; onSelect: (tab: AdminTab) => void; onLogout: () => void }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const go = (tab: AdminTab) => { setMoreOpen(false); onSelect(tab); window.scrollTo(0, 0); };

  useEffect(() => {
    if (!moreOpen) return;
    const outside = (e: PointerEvent) => { if (!bar.current?.contains(e.target as Node)) setMoreOpen(false); };
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') setMoreOpen(false); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [moreOpen]);

  const phoneItem = (on: boolean) => `h-16 flex flex-col items-center justify-center gap-1 text-[11px] font-semibold ${on ? 'text-[#3B2470]' : 'text-slate-500'}`;
  const inMore = TABS.slice(ON_PHONE).some((t) => t.id === active);

  return (
    <>
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 lg:h-16 flex items-center justify-center lg:justify-start gap-8">
          <span className="rh-title text-[1.65rem] leading-none text-[#24134A] whitespace-nowrap">RacketHeads <span className="text-[#C93D6E]">Kochi</span></span>
          <nav aria-label="Admin" className="hidden lg:flex self-stretch gap-6 xl:gap-7 flex-1">
            {TABS.map(({ id, label }) => (
              <button key={id} type="button" onClick={() => go(id)} aria-current={active === id ? 'page' : undefined}
                className={`relative text-[15px] font-medium transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:rounded-t after:bg-[#3B2470] after:transition-transform ${active === id ? 'text-[#24134A] font-semibold after:scale-x-100' : 'text-slate-500 hover:text-[#24134A] after:scale-x-0'}`}>
                {label}
              </button>
            ))}
          </nav>
          <button type="button" onClick={onLogout} title="Log out" aria-label="Log out" className="hidden lg:inline-flex w-10 h-10 items-center justify-center rounded-lg text-slate-500 hover:text-[#24134A] hover:bg-slate-100 transition-colors">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <nav ref={bar} aria-label="Admin" className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 pb-[env(safe-area-inset-bottom)]">
        {moreOpen && (
          <div className="absolute bottom-full right-3 mb-2 w-48 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5">
            {TABS.slice(ON_PHONE).map(({ id, label, Icon }) => (
              <button key={id} type="button" onClick={() => go(id)} aria-current={active === id ? 'page' : undefined} className={`w-full h-12 px-4 flex items-center gap-3 text-[15px] font-medium ${active === id ? 'text-[#3B2470]' : 'text-slate-700'}`}>
                <Icon className="w-5 h-5" /> {label}
              </button>
            ))}
            <button type="button" onClick={onLogout} className="w-full h-12 px-4 flex items-center gap-3 text-[15px] font-medium text-slate-700 border-t border-slate-100 mt-1">
              <LogOut className="w-5 h-5" /> Log out
            </button>
          </div>
        )}
        <div className="grid grid-cols-5">
          {TABS.slice(0, ON_PHONE).map(({ id, label, Icon }) => (
            <button key={id} type="button" onClick={() => go(id)} aria-current={active === id ? 'page' : undefined} className={phoneItem(active === id)}>
              <Icon className="w-[22px] h-[22px]" /> {label}
            </button>
          ))}
          <button type="button" onClick={() => setMoreOpen((o) => !o)} aria-expanded={moreOpen} className={phoneItem(inMore || moreOpen)}>
            <Ellipsis className="w-[22px] h-[22px]" /> More
          </button>
        </div>
      </nav>
    </>
  );
}
