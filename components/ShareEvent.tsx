'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy, MessageCircle, Share2 } from 'lucide-react';
import { sessionPhase } from '@/lib/sessionTime';

export type ShareableEvent = {
  id: string;
  name: string;
  date: string;
  time?: string;
  venue?: string;
  requiresPayment?: boolean;
  amount?: number;
  participantLimit: number;
  confirmedCount?: number;
  eventType?: 'community' | 'doubles';
  isActive: boolean;
};

/** The invitation people receive. Only public event details; never any player's information. */
export function eventMessage(event: ShareableEvent, origin: string, boldTitle = false): string {
  const day = new Date(`${event.date}T00:00:00`);
  const date = isNaN(day.getTime())
    ? event.date
    : day.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const left = Math.max(0, event.participantLimit - (event.confirmedCount ?? 0));
  const open = event.isActive && sessionPhase(event.date, event.time) === 'upcoming';
  const waitlist = open && left === 0 && event.eventType !== 'doubles';

  const lines = [boldTitle ? `*${event.name}*` : event.name, 'RacketHeads Kochi', '', `Date: ${date}`];
  if (event.time) lines.push(`Time: ${event.time}`);
  if (event.venue) lines.push(`Venue: ${event.venue}`);
  lines.push(`Entry: ${event.requiresPayment === false ? 'Free' : `₹${event.amount ?? 150}`}`);
  if (open) {
    lines.push(left > 0 ? `Spots left: ${left} of ${event.participantLimit}` : waitlist ? 'Spots: full, waiting list open' : 'Spots: full');
    if (left > 0 || waitlist) {
      lines.push('', `${waitlist ? 'Join the waiting list' : 'Book your spot'}: ${origin}/register?event=${encodeURIComponent(event.id)}`);
    }
  }
  return lines.join('\n');
}

export default function ShareEvent({ event, buttonClassName }: { event: ShareableEvent; buttonClassName: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no');
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const outside = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setIsOpen(false); };
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsOpen(false); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [isOpen]);

  // Phones open their own share sheet (WhatsApp, Instagram, Messages...); computers get the small panel
  const share = async () => {
    setCopied('no');
    if (typeof navigator.share === 'function' && matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ title: event.name, text: eventMessage(event, location.origin) });
        return;
      } catch (e) {
        if ((e as Error).name === 'AbortError') return; // closed without sharing
      }
    }
    setIsOpen((o) => !o);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(eventMessage(event, location.origin));
      setCopied('yes');
      setTimeout(() => setCopied('no'), 2000);
    } catch {
      setCopied('failed');
    }
  };

  return (
    <div ref={box} className="relative shrink-0">
      <button
        type="button"
        onClick={share}
        aria-expanded={isOpen}
        className={buttonClassName}
      >
        <Share2 className="w-[18px] h-[18px]" /> Share
      </button>

      {isOpen && (
        <div role="dialog" aria-label="Share this event" className="absolute right-0 text-left top-full mt-2 z-30 w-[min(22rem,calc(100vw-2rem))] bg-white border border-slate-200 rounded-2xl shadow-xl p-4 animate-in fade-in zoom-in-95 duration-150">
          <p className="text-sm font-bold text-slate-800 mb-2">Message to share</p>
          <p className="whitespace-pre-wrap [overflow-wrap:anywhere] text-sm leading-relaxed text-slate-600 bg-slate-50 border border-slate-100 rounded-xl p-3 mb-3 select-text">{eventMessage(event, location.origin)}</p>
          <div className="grid grid-cols-2 gap-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(eventMessage(event, location.origin, true))}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#128C4B] hover:bg-[#0F7A41] text-white text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp
            </a>
            <button type="button" onClick={copy} className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-brand-purple text-sm font-semibold transition-colors">
              {copied === 'yes' ? <><Check className="w-4 h-4" /> Copied</> : <><Copy className="w-4 h-4" /> Copy text</>}
            </button>
          </div>
          <p aria-live="polite" className={copied === 'failed' ? 'text-xs text-rose-600 font-medium mt-2' : 'sr-only'}>
            {copied === 'failed' ? 'Could not copy. Select the message above and copy it.' : copied === 'yes' ? 'Copied' : ''}
          </p>
        </div>
      )}
    </div>
  );
}
