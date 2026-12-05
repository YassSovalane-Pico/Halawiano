import Link from 'next/link';
import { getCachedActiveCatalog } from '@/lib/catalog';
import { getEffectiveStoreSettings } from '@/app/api/settings/route';
import GsapReveal from '@/components/common/GsapReveal';
import CakeStage3D from '@/components/store/CakeStage3D';
import InteractiveShowcase from '@/components/store/InteractiveShowcase';
import OffersMarquee from '@/components/store/OffersMarquee';
import WhatsAppContact from '@/components/store/WhatsAppContact';
import {
  OpeningSearchShell,
  WarmConversionPill,
} from '@/components/store/HomeInteractive';
import styles from './page.module.css';

export const revalidate = 60;

export default async function HomePage() {
  const [{ categories, products }, settings] = await Promise.all([
    getCachedActiveCatalog(),
    getEffectiveStoreSettings().catch(() => null),
  ]);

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
                  اطلب أرقى التورت والحلويات الشرقية والكوكيز المحضرة يومياً من مطبخ الدار، مع تتبع فوري لمراحل التجهيز والتوصيل.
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

      {/* 3. شريط العروض والخصومات المتحرك */}
      {settings?.offersEnabled !== false && (
        <section className={styles.offersSection}>
          <div className="container">
            <GsapReveal stagger={0.08}>
              <div className={styles.chapterLead}>
                <h2 className={`serif-display ${styles.sectionHeading}`} data-animate>
                  عروض <span className="serif-italic">وباقات</span> الدار
                </h2>
                <p className={styles.chapterSupport} data-animate>
                  خصومات وهدايا تُطبّق تلقائياً داخل سلتك عند طلب أكثر من صنف.
                </p>
              </div>
            </GsapReveal>
          </div>
          <OffersMarquee settings={settings} />
        </section>
      )}

      {/* 4. قسم التحويل الختامي الدافئ + تواصل معنا عبر واتساب */}
      <section className={styles.warmHorizon}>
        <div className={styles.grainOverlay} aria-hidden="true" />
        <div className={`container ${styles.warmContent}`}>
          <h2 className={`serif-display ${styles.closingHeading}`}>
            اطلب حلواك الفاخرة{' '}
            <span className="serif-italic">في أقل من دقيقة</span>
          </h2>
          <p className={styles.warmSupport}>
            أنشئ حسابك برقم الهاتف أو تصفح القائمة مباشرة لتجربة طلب سلسة، أو تواصل معنا مباشرة عبر واتساب.
          </p>
          <WarmConversionPill />
          <WhatsAppContact
            className={styles.whatsappHorizonBtn}
            label="تواصل معنا عبر واتساب"
          />
        </div>
      </section>
    </div>
  );
}
