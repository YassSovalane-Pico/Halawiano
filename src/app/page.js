import Link from 'next/link';
import { connectDB } from '@/lib/db';
import Category from '@/models/Category';
import Product from '@/models/Product';
import ProductCard from '@/components/store/ProductCard';
import styles from './page.module.css';

export const dynamic = 'force-dynamic';

const CATEGORY_EMOJIS = ['🎂', '🍯', '🍩', '🍪', '🍰', '🍨', '🧁'];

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
      {/* البنر الترحيبي */}
      <section className={styles.heroSection}>
        <div className={`container ${styles.heroGrid}`}>
          <div className={styles.heroContent}>
            <span className="badge badge-pink">طازج كل يوم من مطبخ حلويانو ✨</span>
            <h1 className={styles.heroTitle}>
              أحلى لحظات يومك تبدأ بقطعة حلوى من <span className={styles.highlight}>حلويانو</span>
            </h1>
            <p className={styles.heroSubtitle}>
              اختر من بين أشهى التورت والحلويات الشرقية والدوناتس والكوكيز المحضرة بحب، واطلبها في ثوانٍ مع الدفع عند الاستلام.
            </p>
            <div className={styles.heroActions}>
              <Link href="/menu" className="btn btn-primary">
                اطلب الآن
              </Link>
              <Link href="/orders" className="btn btn-outline">
                تتبع طلبك
              </Link>
            </div>
          </div>

          <div className={styles.heroVisual} aria-hidden="true">
            <div className={styles.visualCard}>
              <div className={styles.visualEmoji}>🧁</div>
              <div className={styles.floatingTagTop}>فراولة وفانيليا 🍓</div>
              <div className={styles.floatingTagBottom}>دفع عند الاستلام 💵</div>
            </div>
          </div>
        </div>
      </section>

      {/* شريط الأقسام */}
      <section className={`container ${styles.section}`}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>تصفح حسب القسم</h2>
          <Link href="/menu" className={styles.sectionLink}>
            عرض المنيو بالكامل ←
          </Link>
        </div>

        {categories.length === 0 ? (
          <p className={styles.previewNote}>لا توجد أقسام مضافة بعد.</p>
        ) : (
          <div className={styles.categoriesGrid}>
            {categories.map((cat, idx) => (
              <Link
                key={cat._id}
                href={`/menu?category=${encodeURIComponent(cat.slug)}`}
                className={`card ${styles.categoryCard}`}
              >
                <span className={styles.categoryEmoji}>
                  {CATEGORY_EMOJIS[idx % CATEGORY_EMOJIS.length]}
                </span>
                <span className={styles.categoryName}>{cat.name}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* مختارات حلويانو */}
      <section className={`container ${styles.section}`}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>مختارات حلويانو المميزة</h2>
          <Link href="/menu" className={styles.sectionLink}>
            كل الحلويات ←
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="card" style={{ padding: 32, textAlign: 'center' }}>
            لا توجد حلويات متاحة حالياً — يمكن للأدمن إضافتها من لوحة التحكم.
          </div>
        ) : (
          <div className={styles.productsGrid}>
            {products.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        )}
      </section>

      {/* مميزات حلويانو */}
      <section className={`container ${styles.section}`}>
        <div className={styles.featuresGrid}>
          <div className={`card ${styles.featureCard}`}>
            <span className={styles.featureIcon}>🍓</span>
            <h3>مكونات طازجة يومياً</h3>
            <p>كل الأصناف تُحضر يومياً بأجود أنواع الكريمة والشوكولاتة والفواكه.</p>
          </div>
          <div className={`card ${styles.featureCard}`}>
            <span className={styles.featureIcon}>🛵</span>
            <h3>تتبع لحظي لطلبك</h3>
            <p>تابع حالة طلبك من لحظة التجهيز حتى خروج المندوب والتسليم.</p>
          </div>
          <div className={`card ${styles.featureCard}`}>
            <span className={styles.featureIcon}>💵</span>
            <h3>الدفع عند الاستلام</h3>
            <p>اطلب بكل راحة وادفع نقداً عند استلام طلبك أمام باب بيتك.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
