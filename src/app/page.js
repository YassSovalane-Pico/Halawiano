import { getCachedActiveCatalog } from '@/lib/catalog';
import { getEffectiveStoreSettings } from '@/app/api/settings/route';
import GsapReveal from '@/components/common/GsapReveal';
import CakeStage3D from '@/components/store/CakeStage3D';
import InteractiveShowcase from '@/components/store/InteractiveShowcase';
import OffersMarquee from '@/components/store/OffersMarquee';
import {
  HomeOffersLead,
  HomeOpeningCopy,
  HomeProofStrip,
  HomeShowcaseLead,
  HomeWarmCopy,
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
      {/* 1. الافتتاحية السينمائية + مسرح الحلويات ثلاثي الأبعاد */}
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
                <HomeOpeningCopy />

                <div data-animate>
                  <OpeningSearchShell />
                </div>
              </div>
            </GsapReveal>

            <div className={styles.opening3DColumn}>
              <CakeStage3D />
            </div>
          </div>

          <HomeProofStrip categories={categories} />
        </div>
      </section>

      {/* 2. فصل تحريري + عرض تفاعلي للأقسام وخزائن المنتجات */}
      <section className={`container ${styles.chapterSection}`}>
        <GsapReveal stagger={0.08}>
          <HomeShowcaseLead />
        </GsapReveal>

        <InteractiveShowcase categories={categories} products={products} />
      </section>

      {/* 3. شريط العروض والخصومات المتحرك */}
      {settings?.offersEnabled !== false && (
        <section className={styles.offersSection}>
          <div className="container">
            <GsapReveal stagger={0.08}>
              <HomeOffersLead />
            </GsapReveal>
          </div>
          <OffersMarquee settings={settings} products={products} />
        </section>
      )}

      {/* 4. قسم التحويل الختامي الدافئ */}
      <section className={styles.warmHorizon}>
        <div className={styles.grainOverlay} aria-hidden="true" />
        <div className={`container ${styles.warmContent}`}>
          <HomeWarmCopy />
          <WarmConversionPill />
        </div>
      </section>
    </div>
  );
}
