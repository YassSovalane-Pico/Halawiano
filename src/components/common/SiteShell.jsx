'use client';

import { usePathname } from 'next/navigation';
import Navbar from './Navbar';
import Footer from './Footer';

/**
 * غلاف عام للموقع يخفي الهيدر والفوتر الخاصين بالمتجر داخل صفحات لوحة تحكم الأدمن (/admin)
 * لأن لوحة الأدمن لها شريط جانبي وتصميم مخصص
 */
export default function SiteShell({ children }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <main style={{ flex: 1 }}>{children}</main>
      <Footer />
    </div>
  );
}
