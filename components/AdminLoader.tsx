'use client';

import { useEffect, useState } from 'react';

/** The public site's loading screen (same logo and colours), shown while the admin checks the sign-in. */
export default function AdminLoader({ loading }: { loading: boolean }) {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (loading) return;
    const t = setTimeout(() => setGone(true), 350);
    return () => clearTimeout(t);
  }, [loading]);

  if (gone) return null;
  return (
    <div className={`rh-admin-loader ${loading ? '' : 'is-done'}`} role="status" aria-label="Loading">
      <img src="/assets/logo-web.webp" alt="" width={700} height={383} />
      <span><i /></span>
    </div>
  );
}
