'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function Tracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname?.startsWith('/admin')) return; // the organisers' own visits aren't visitors
    fetch('/api/track', { method: 'POST' }).catch(() => {});
  }, [pathname]);

  return null;
}
