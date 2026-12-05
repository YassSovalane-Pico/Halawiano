import { Cairo } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/components/common/AuthContext';
import { CartProvider } from '@/components/store/CartContext';
import SiteShell from '@/components/common/SiteShell';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '600', '700', '800', '900'],
  variable: '--font-cairo',
  display: 'swap',
});

export const metadata = {
  title: 'حلويانو | حلويات طازجة بطعم السعادة',
  description: 'اطلب ألذ الحلويات الشرقية والغربية والتورت والكوكيز أونلاين من حلويانو مع الدفع عند الاستلام.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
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
