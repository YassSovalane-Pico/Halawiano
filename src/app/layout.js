import { Amiri, Bodoni_Moda, Cairo, Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/components/common/AuthContext';
import { LanguageProvider } from '@/components/common/LanguageContext';
import { CartProvider } from '@/components/store/CartContext';
import SiteShell from '@/components/common/SiteShell';

const amiri = Amiri({
  subsets: ['arabic', 'latin'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-amiri',
  display: 'swap',
});

const bodoni = Bodoni_Moda({
  subsets: ['latin'],
  weight: ['400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-bodoni',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-cairo',
  display: 'swap',
});

export const metadata = {
  title: 'حلويانو | دار الحلويات الفاخرة',
  description:
    'تجربة سينمائية لطلب أفخر الحلويات والتورت والكوكيز المحضرة يومياً من مطبخ الدار.',
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${amiri.variable} ${bodoni.variable} ${inter.variable} ${cairo.variable}`}
    >
      <body>
        <LanguageProvider>
          <AuthProvider>
            <CartProvider>
              <SiteShell>{children}</SiteShell>
            </CartProvider>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
