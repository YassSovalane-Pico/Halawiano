import Link from 'next/link';
import { getCachedActiveCatalog } from '@/lib/catalog';
import GsapReveal from '@/components/common/GsapReveal';
import Tilt3DCard from '@/components/common/Tilt3DCard';
import CakeStage3D from '@/components/store/CakeStage3D';
import InteractiveShowcase from '@/components/store/InteractiveShowcase';
import {
  FaqAccordion,
  OpeningSearchShell,
  WarmConversionPill,
} from '@/components/store/HomeInteractive';
import styles from './page.module.css';

export const revalidate = 60;

async function getHomeData() {
  try {
    const { categories, products } = await getCachedActiveCatalog();
    const availableProducts = products.filter((p) => p.isAvailable);

    return {
      categories,
      products: availableProducts,
      totalProductsCount: availableProducts.length,
    };
  } catch {
    return { categories: [], products: [], totalProductsCount: 0 };
  }
}

export default async function HomePage() {
  const { categories, products, totalProductsCount } = await getHomeData();

  return (
    <div className={styles.page}>
      {/* 1. الافتتاحية السينمائية + مسرح التورتة ثلاثي الأبعاد على اليسار */}
      <section className={styles.openingStage}>
        <div className={styles.stageMediaLayer} aria-hidden="true">
          <div className={styles.lightWedgeOne} />
          <div className={styles.lightWedgeTwo} />
          <div className={styles.cakeAmbientHalo} />
          <div className={styles.stageBottomFade} />
        </div>

        <div className={`container ${styles.openingContainer}`}>
          <div className={styles.openingSplit}>
            <GsapReveal mode="mount" stagger={0.08}>
              <div className={styles.openingCopy}>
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

            {/* المساحة اليسرى: مجسم تورتة الشوكولاتة ثلاثية الأبعاد على ستاند فاخر */}
            <div className={styles.opening3DColumn}>
              <CakeStage3D />
            </div>
          </div>

          {/* شريط الأقسام التفاعلي السريع في نهاية الشاشة الأولى */}
          {categories.length > 0 && (
            <div className={styles.openingProofStrip}>
              <span className={styles.proofLabel}>أقسام الدار</span>
              <div className={styles.heroCategoryRail}>
                {categories.map((cat) => (
                  <Link
                    key={cat._id}
                    href={`/menu?category=${encodeURIComponent(cat.slug)}`}
                    className={styles.heroCatPill}
                  >
                    <span className={styles.heroCatDot} aria-hidden="true" />
                    <span>{cat.name}</span>
                    <span className={styles.heroCatArrow} aria-hidden="true">←</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. فصل تحريري + عرض تفاعلي للأقسام وخزائن المنتجات */}
      <section className={`container ${styles.chapterSection}`}>
        <GsapReveal stagger={0.08}>
          <div className={styles.chapterLead}>
            <h2 className={`serif-display ${styles.chapterHeading}`} data-animate>
              تشكيلة صيغت <span className="serif-italic">بدقة</span> تليق بضيوفكم
            </h2>
            <p className={styles.chapterSupport} data-animate>
              انتقل بين أقسام الدار مباشرة لاستكشاف تورت الجاناش البلجيكي والكنافة بالمانجو والكوكيز المخبوزة طازجاً.
            </p>
          </div>
        </GsapReveal>

        <InteractiveShowcase categories={categories} products={products} />
      </section>

      {/* 3. فصل المزايا الرئيسية */}
      <section className={`container ${styles.chapterSectionCompact}`}>
        <GsapReveal stagger={0.08}>
          <div className={styles.chapterLead}>
            <h2 className={`serif-display ${styles.sectionHeading}`} data-animate>
              تجربة طلب <span className="serif-italic">منضبطة</span>
            </h2>
          </div>

          <div className={styles.foundationGrid}>
            <div data-animate>
              <Tilt3DCard className={styles.foundationCase} maxTilt={4}>
                <div className={styles.foundationArtwork}>
                  <div className={styles.floatingChip}>قيد التجهيز</div>
                  <div className={styles.floatingChipMuted}>تتبع مباشر</div>
                </div>
                <div className={styles.foundationCaption}>
                  <strong>تتبع فوري ومباشر</strong>
                  <span>متابعة كل مرحلة حتى التسليم.</span>
                </div>
              </Tilt3DCard>
            </div>

            <div data-animate>
              <Tilt3DCard className={styles.foundationCase} maxTilt={4}>
                <div className={styles.foundationArtwork}>
                  <div className={styles.floatingChip}>الدفع عند الاستلام</div>
                  <div className={styles.floatingChipMuted}>حساب محفوظ</div>
                </div>
                <div className={styles.foundationCaption}>
                  <strong>سداد نقدي موثوق</strong>
                  <span>عنوان محفوظ وإتمام سريع للطلب.</span>
                </div>
              </Tilt3DCard>
            </div>
          </div>
        </GsapReveal>
      </section>

      {/* 4. الاقتباس التحريري وشريط الأرقام الذهبية المعدنية */}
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

      {/* 5. قسم الأسئلة الشائعة المقسم */}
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

      {/* 6. قسم التحويل الختامي الدافئ */}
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
