import Link from 'next/link';
import { connectDB } from '@/lib/db';
import Category from '@/models/Category';
import Product from '@/models/Product';
import ProductCard from '@/components/store/ProductCard';
import GsapReveal from '@/components/common/GsapReveal';
import Tilt3DCard from '@/components/common/Tilt3DCard';
import {
  FaqAccordion,
  OpeningSearchShell,
  WarmConversionPill,
} from '@/components/store/HomeInteractive';
import styles from './page.module.css';

export const dynamic = 'force-dynamic';

async function getHomeData() {
  try {
    await connectDB();
    const categories = await Category.find({ isActive: true })
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();

    const activeIds = categories.map((c) => c._id);
    const [products, totalProductsCount] = await Promise.all([
      Product.find({
        categoryId: { $in: activeIds },
        isAvailable: true,
      })
        .populate('categoryId', 'name slug')
        .sort({ soldCount: -1, createdAt: -1 })
        .limit(6)
        .lean(),
      Product.countDocuments({ isAvailable: true }),
    ]);

    return {
      categories: JSON.parse(JSON.stringify(categories)),
      products: JSON.parse(JSON.stringify(products)),
      totalProductsCount,
    };
  } catch {
    return { categories: [], products: [], totalProductsCount: 0 };
  }
}

export default async function HomePage() {
  const { categories, products, totalProductsCount } = await getHomeData();

  return (
    <div className={styles.page}>
      {/* 1. الافتتاحية السينمائية (900px Black Stage + Object Still-Life + Proof Rail) */}
      <section className={styles.openingStage}>
        {/* المشهد المظلم في الخلفية مع الإضاءة القطرية والـ Vignette */}
        <div className={styles.stageMediaLayer} aria-hidden="true">
          <img
            src="/images/hero-patisserie.jpg"
            alt=""
            className={styles.stageImage}
          />
          <div className={styles.lightWedgeOne} />
          <div className={styles.lightWedgeTwo} />
          <div className={styles.stageVignette} />
          <div className={styles.stageBottomFade} />
        </div>

        <div className={`container ${styles.openingContainer}`}>
          <GsapReveal mode="mount" stagger={0.08}>
            <div className={styles.openingCopy}>
              <span className={styles.reviewBadge} data-animate>
                دار حلويانو • تحضير يومي طازج
              </span>

              <h1 className={`serif-display ${styles.openingHeadline}`} data-animate>
                حلويات فاخرة{' '}
                <span className="serif-italic">بلا تنازلات</span>
              </h1>

              <p className={styles.openingSupport} data-animate>
                اطلب أرقى التورت والحلويات الشرقية والكوكيز المحضرة يومياً من مطبخ الدار، مع تتبع فوري لمراحل التجهيز وسداد نقدي عند الاستلام.
              </p>

              <div data-animate>
                <OpeningSearchShell />
              </div>
            </div>
          </GsapReveal>

          {/* شريط الأقسام السفلي أحادي اللون في نهاية الشاشة الأولى */}
          {categories.length > 0 && (
            <div className={styles.openingProofStrip}>
              <span className={styles.proofLabel}>أقسام الدار المعتمدة</span>
              <div className={styles.proofLinks}>
                {categories.map((cat) => (
                  <Link
                    key={cat._id}
                    href={`/menu?category=${encodeURIComponent(cat.slug)}`}
                    className={styles.proofChip}
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. فصل تحريري + شبكة خزائن العرض الليلية (Display-Case Mosaic) */}
      <section className={`container ${styles.chapterSection}`}>
        <GsapReveal stagger={0.08}>
          <div className={styles.chapterLead}>
            <h2 className={`serif-display ${styles.chapterHeading}`} data-animate>
              تشكيلة صيغت <span className="serif-italic">بدقة</span> تليق بضيوفكم
            </h2>
            <p className={styles.chapterSupport} data-animate>
              توازن دقيق بين المذاق الغني والتقديم الراقي، من تورت الجاناش البلجيكي والكنافة بالمانجو إلى الكوكيز المخبوزة طازجاً.
            </p>
          </div>
        </GsapReveal>

        {products.length === 0 ? (
          <div className="display-case" style={{ padding: 48, textAlign: 'center' }}>
            <div className="masked-rim" aria-hidden="true" />
            <p style={{ color: 'var(--color-body)' }}>لا توجد أصناف متاحة حالياً.</p>
          </div>
        ) : (
          <GsapReveal className={styles.capabilityGrid} stagger={0.08}>
            {products.map((item) => (
              <div key={item._id} data-animate>
                <ProductCard product={item} />
              </div>
            ))}
          </GsapReveal>
        )}

        <div className={styles.centerActionWrap}>
          <Link href="/menu" className="btn btn-outline">
            استعراض القائمة الكاملة ←
          </Link>
        </div>
      </section>

      {/* 3. فصل الأنظمة والمكونات (Foundation Split Mosaic) */}
      <section className={`container ${styles.chapterSectionCompact}`}>
        <GsapReveal stagger={0.08}>
          <div className={styles.chapterLead}>
            <h2 className={`serif-display ${styles.sectionHeading}`} data-animate>
              تجربة طلب <span className="serif-italic">منضبطة</span> في كل خطوة
            </h2>
            <p className={styles.chapterSupport} data-animate>
              نظام مصمم ليمنحك وضوحاً كاملاً من اختيار الصنف وحتى استلام الفاتورة.
            </p>
          </div>

          <div className={styles.foundationGrid}>
            <div data-animate>
              <Tilt3DCard className={styles.foundationCase} maxTilt={4}>
                <div className={styles.foundationArtwork}>
                  <div className={styles.floatingChip}>طلب #HLW-1042 • قيد التجهيز</div>
                  <div className={styles.floatingChipMuted}>تحديث تلقائي كل 15 ثانية</div>
                </div>
                <div className={styles.foundationCaption}>
                  <strong>تتبع فوري ومباشر.</strong>
                  <span>
                    تابع انتقال طلبك من التجهيز إلى الخروج للتوصيل وحتى التسليم دون عناء المتابعة الهاتفية.
                  </span>
                </div>
              </Tilt3DCard>
            </div>

            <div data-animate>
              <Tilt3DCard className={styles.foundationCase} maxTilt={4}>
                <div className={styles.foundationArtwork}>
                  <div className={styles.floatingChip}>الدفع نقداً عند الاستلام</div>
                  <div className={styles.floatingChipMuted}>سجل طلبات وعنوان افتراضي محفوظ</div>
                </div>
                <div className={styles.foundationCaption}>
                  <strong>موثوقية كاملة في السداد.</strong>
                  <span>
                    احفظ عنوانك المفضل مرة واحدة وأتمم طلباتك خلال ثوانٍ مع مراجعة الأسعار بشفافية تامة.
                  </span>
                </div>
              </Tilt3DCard>
            </div>
          </div>
        </GsapReveal>
      </section>

      {/* 4. الاقتباس التحريري وشريط الأرقام الذهبية المعدنية (Metallic Numerical Proof) */}
      <section className={styles.quoteSection}>
        <div className="container">
          <GsapReveal stagger={0.08}>
            <blockquote className={`serif-display ${styles.editorialQuote}`} data-animate>
              &ldquo;الحلوى الاستثنائية تبدأ باحترام الخامة والوقت، وتكتمل حين تصل إليكم{' '}
              <span className="serif-italic">بذات النضارة</span> التي خرجت بها من المطبخ.&rdquo;
              <footer className={styles.quoteAttribution}>
                مطبخ دار حلويانو للحلويات الفاخرة
              </footer>
            </blockquote>
          </GsapReveal>
        </div>

        <div className={styles.metricBand}>
          <div className={`container ${styles.metricGrid}`}>
            <div className={styles.metricItem}>
              <div className={styles.amberGlow} aria-hidden="true" />
              <span className={`metallic-numeral ${styles.metricValue}`}>
                {totalProductsCount || 7}+
              </span>
              <span className={styles.metricLabel}>صنفاً متاحاً بالتحضير اليومي</span>
            </div>

            <div className={styles.metricItem}>
              <div className={styles.amberGlow} aria-hidden="true" />
              <span className={`metallic-numeral ${styles.metricValue}`}>15s</span>
              <span className={styles.metricLabel}>معدل التحديث التلقائي لحالة الطلب</span>
            </div>

            <div className={styles.metricItem}>
              <div className={styles.amberGlow} aria-hidden="true" />
              <span className={`metallic-numeral ${styles.metricValue}`}>100%</span>
              <span className={styles.metricLabel}>سداد نقدي آمن عند الاستلام</span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. قسم الأسئلة الشائعة المقسم (Objection Split) */}
      <section className={`container ${styles.faqSection}`}>
        <div className={styles.faqSplit}>
          <div className={styles.faqIntro}>
            <h2 className={`serif-display ${styles.sectionHeading}`}>
              أسئلة <span className="serif-italic">شائعة</span>
            </h2>
            <p className={styles.faqContact}>
              إجابات مباشرة حول آلية الطلب والتوصيل ومتابعة الحساب.
            </p>
          </div>
          <FaqAccordion />
        </div>
      </section>

      {/* 6. قسم التحويل الختامي الدافئ (Warm Grain Horizon) */}
      <section className={styles.warmHorizon}>
        <div className={styles.grainOverlay} aria-hidden="true" />
        <div className={`container ${styles.warmContent}`}>
          <h2 className={`serif-display ${styles.closingHeading}`}>
            اطلب حلواك الفاخرة{' '}
            <span className="serif-italic">في أقل من دقيقة</span>
          </h2>
          <p className={styles.warmSupport}>
            أنشئ حسابك برقم الهاتف أو تصفح القائمة مباشرة لتجربة طلب سلسة ودفع عند الاستلام.
          </p>
          <WarmConversionPill />
        </div>
      </section>
    </div>
  );
}
