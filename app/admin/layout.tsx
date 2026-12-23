import { THEME_BOOT } from '@/components/admin/theme';

// Sets the dashboard's light or dark theme before anything is drawn.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      {children}
    </>
  );
}
