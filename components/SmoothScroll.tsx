'use client';

import { useEffect, useRef } from 'react';
import Script from 'next/script';

type LenisInstance = { raf: (t: number) => void; destroy: () => void };
type LenisWindow = Window & { Lenis?: new (options: Record<string, unknown>) => LenisInstance };

/**
 * The same smooth scrolling as the public pages, for pages that don't use the RH shell (the admin).
 * Only for a mouse / trackpad on a wide screen; phones and tablets keep their own native scrolling.
 */
export default function SmoothScroll() {
  const start = useRef<() => void>(() => {});

  useEffect(() => {
    const wide = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let lenis: LenisInstance | null = null;
    let frame = 0;
    const loop = (t: number) => { lenis?.raf(t); frame = requestAnimationFrame(loop); };
    // boxes and pop-ups that scroll by themselves keep their normal scrolling
    const scrollsItself = (node: Element) =>
      node !== document.body && node !== document.documentElement &&
      node.scrollHeight > node.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(node).overflowY);

    const update = () => {
      const Lenis = (window as LenisWindow).Lenis;
      const on = !!Lenis && wide.matches && !reduce.matches;
      if (on && !lenis) {
        lenis = new Lenis({ lerp: 0.14, smoothWheel: true, wheelMultiplier: 1, prevent: scrollsItself });
        frame = requestAnimationFrame(loop);
      } else if (!on && lenis) {
        cancelAnimationFrame(frame); lenis.destroy(); lenis = null;
      }
    };
    start.current = update;
    update();
    wide.addEventListener('change', update);
    reduce.addEventListener('change', update);
    return () => {
      wide.removeEventListener('change', update);
      reduce.removeEventListener('change', update);
      cancelAnimationFrame(frame);
      lenis?.destroy();
    };
  }, []);

  return <Script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js" strategy="afterInteractive" onReady={() => start.current()} />;
}
