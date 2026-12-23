'use client';

import { useState } from 'react';
import Script from 'next/script';
import { NAV_HTML, FOOTER_HTML, LOADER_HTML } from './markup';

/**
 * Wraps one of the app's own React pages in the new RacketHeads design:
 * same navbar, footer, fonts, stylesheet and page script as the static design pages.
 */
export default function RHShell({ page, children }: { page: string; children: React.ReactNode }) {
  const [contentReady, setContentReady] = useState(false);
  // main.js turns smooth scrolling on only if Lenis is already there, so it waits for Lenis (or its failure) too
  const [lenisDone, setLenisDone] = useState(false);
  return (
    <div className="rh-shell" data-rh-page={page}>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700&display=swap" precedence="default" />
      <link rel="stylesheet" href="/styles.css?v=20261223a" precedence="high" />
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" />
      <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: LOADER_HTML }} />
      <div dangerouslySetInnerHTML={{ __html: NAV_HTML }} />
      {children}
      <div dangerouslySetInnerHTML={{ __html: FOOTER_HTML }} />
      <Script src="/content.js?v=20261224a" strategy="afterInteractive" onLoad={() => setContentReady(true)} onReady={() => setContentReady(true)} />
      <Script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js" strategy="afterInteractive" onReady={() => setLenisDone(true)} onError={() => setLenisDone(true)} />
      {contentReady && lenisDone && <Script src="/main.js?v=20261224b" strategy="afterInteractive" />}
    </div>
  );
}
