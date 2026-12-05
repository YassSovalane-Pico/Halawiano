import Link from 'next/link';
import { connectDB } from '@/lib/db';
import Category from '@/models/Category';
import Product from '@/models/Product';
import ProductCard from '@/components/store/ProductCard';
import Logo from '@/components/common/Logo';
import Tilt3DCard from '@/components/common/Tilt3DCard';
import GsapReveal from '@/components/common/GsapReveal';
import {
  CashIcon,
  PastryIcon,
  SparkleIcon,
  TruckIcon,
} from '@/components/common/Icons';
import styles from './page.module.css';

export const dynamic = 'force-dynamic';

async function getHomeData() {
  try {
    await connectDB();
    const categories = await Category.find({ isActive: true })
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();

    const activeIds = categories.map((c) => c._id);
    const products = await Product.find({
      categoryId: { $in: activeIds },
      isAvailable: true,
    })
      .populate('categoryId', 'name slug')
      .sort({ soldCount: -1, createdAt: -1 })
      .limit(8)
      .lean();

    return {
      categories: JSON.parse(JSON.stringify(categories)),
      products: JSON.parse(JSON.stringify(products)),
    };
  } catch {
    return { categories: [], products: [] };
  }
}

export default async function HomePage() {
  const { categories, products } = await getHomeData();

  return (
    <div className={styles.page}>
      {/* الواجهة الافتتاحية الملكية الداكنة (#3C2F3A -> #6E4E58) */}
      <section className={styles.heroSection}>
        <div className={`container ${styles.heroGrid}`}>
          <GsapReveal mode="mount" stagger={0.1}>
            <div className={styles.heroContent}>
              <span className={styles.heroBadge} data-animate>
                <SparkleIcon size={15} />
                دار حلويانو للحلويات الفاخرة
              </span>
              <h1 className={styles.heroTitle} data-animate>
                مذاق رفيع يُحضّر يومياً ليتوّج{' '}
                <span className={styles.highlight}>أرقى مناسباتكم</span>
              </h1>
              <p className={styles.heroSubtitle} data-animate>
                تشكيلة منتقاة من التورت الفاخرة والحلويات الشرقية والغربية، مُعدة بأجود المكونات الطبيعية وتصلكم حتى باب المنزل مع خدمة الدفع عند الاستلام.
              </p>
              <div className={styles.heroActions} data-animate>
                <Link href="/menu" className="btn btn-luxury">
                  استعراض القائمة
                </Link>
                <Link href="/orders" className={`btn ${styles.heroGhostBtn}`}>
                  متابعة الطلبات
                </Link>
              </div>
            </div>
          </GsapReveal>

          <GsapReveal mode="mount" stagger={0.12}>
            <div className={styles.heroVisual} data-animate>
              <Tilt3DCard className={styles.royalCard} maxTilt={9} scale={1.03}>
                <div className={styles.royalCardInner}>
                  <Logo size="lg" showTagline tone="lightInk" />
                  <div className={styles.royalDivider}>
                    <span />
                    <SparkleIcon size={14} />
                    <span />
                  </div>
                  <p className={styles.royalCaption}>
                    جودة استثنائية • تغليف فاخر • توصيل موثوق
                  </p>
                  <div className={styles.paletteStrip} aria-hidden="true">
                    <span style={{ backgroundColor: '#6E4E58' }} />
                    <span style={{ backgroundColor: '#A87A7C' }} />
                    <span style={{ backgroundColor: '#D3A79E' }} />
                    <span style={{ backgroundColor: '#EFCFC1' }} />
                    <span style={{ backgroundColor: '#FBF0E9' }} />
                  </div>
                </div>
              </Tilt3DCard>
            </div>
          </GsapReveal>
        </div>
      </section>

      {/* شريط الأقسام الرسمي */}
      <section className={`container ${styles.section}`}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>الأقسام الرئيسية</h2>
          <Link href="/menu" className={styles.sectionLink}>
            عرض القائمة الكاملة ←
          </Link>
        </div>

        {categories.length === 0 ? (
          <p className={styles.emptyNote}>لا توجد أقسام مفعلة في الوقت الحالي.</p>
        ) : (
          <GsapReveal className={styles.categoriesGrid} stagger={0.07}>
            {categories.map((cat) => (
              <div key={cat._id} data-animate>
                <Tilt3DCard className={`card ${styles.categoryCard}`} maxTilt={8}>
                  <Link
                    href={`/menu?category=${encodeURIComponent(cat.slug)}`}
                    className={styles.categoryLink}
                  >
                    <span className={styles.categoryIcon}>
                      <PastryIcon size={24} />
                    </span>
                    <span className={styles.categoryName}>{cat.name}</span>
                  </Link>
                </Tilt3DCard>
              </div>
            ))}
          </GsapReveal>
        )}
      </section>

      {/* مختارات الدار */}
      <section className={`container ${styles.section}`}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>مختارات الدار المميزة</h2>
          <Link href="/menu" className={styles.sectionLink}>
            جميع الأصناف ←
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="card" style={{ padding: 36, textAlign: 'center' }}>
            لا توجد أصناف متاحة حالياً.
          </div>
        ) : (
          <GsapReveal className={styles.productsGrid} stagger={0.07}>
            {products.map((item) => (
              <div key={item._id} data-animate>
                <ProductCard product={item} />
              </div>
            ))}
          </GsapReveal>
        )}
      </section>

      {/* معايير الدار */}
      <section className={`container ${styles.section}`}>
        <GsapReveal className={styles.featuresGrid} stagger={0.09}>
          <div data-animate>
            <Tilt3DCard className={`card ${styles.featureCard}`} maxTilt={6}>
              <span className={styles.featureIcon}>
                <PastryIcon size={24} />
              </span>
              <h3>تحضير يومي فاخر</h3>
              <p>تُعدّ كافة الأصناف يومياً وفق معايير دقيقة ومن أجود الخامات المختارة.</p>
            </Tilt3DCard>
          </div>
          <div data-animate>
            <Tilt3DCard className={`card ${styles.featureCard}`} maxTilt={6}>
              <span className={styles.featureIcon}>
                <TruckIcon size={24} />
              </span>
              <h3>تتبع فوري للطلبات</h3>
              <p>متابعة دقيقة لمراحل تجهيز طلبك وشحنه لحظة بلحظة عبر حسابك.</p>
            </Tilt3DCard>
          </div>
          <div data-animate>
            <Tilt3DCard className={`card ${styles.featureCard}`} maxTilt={6}>
              <span className={styles.featureIcon}>
                <CashIcon size={24} />
              </span>
              <h3>الدفع عند الاستلام</h3>
              <p>سداد نقدي ميسر وموثوق عند تسليم الطلب أمام باب منزلك.</p>
            </Tilt3DCard>
          </div>
        </GsapReveal>
      </section>
    </div>
  );
}
