import { Amiri, Cairo } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/components/common/AuthContext';
import { CartProvider } from '@/components/store/CartContext';
import SiteShell from '@/components/common/SiteShell';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-cairo',
  display: 'swap',
});

const amiri = Amiri({
  subsets: ['arabic', 'latin'],
  weight: ['400', '700'],
  variable: '--font-amiri',
  display: 'swap',
});

export const metadata = {
  title: 'حلويانو | دار الحلويات الفاخرة',
  description:
    'تجربة راقية لطلب أفخر الحلويات الشرقية والغربية والتورت والكوكيز المحضرة بعناية مع التوصيل والدفع عند الاستلام.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${amiri.variable}`}>
      <body>
        <AuthProvider>
          <CartProvider>
            <SiteShell>{children}</SiteShell>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
