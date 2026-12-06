'use client';

import { useId, useMemo, useState } from 'react';
import { ORDER_STATUS_LIST, formatPrice } from '@/lib/constants';
import styles from './SimpleCharts.module.css';

const STATUS_COLORS = {
  new: '#cc9166',
  preparing: '#e6b875',
  out_for_delivery: '#9cb8f5',
  delivered: '#79d2a6',
  cancelled: '#f28b9c',
};

const CATEGORY_PALETTE = [
  '#e6c886',
  '#cc9166',
  '#79d2a6',
  '#9cb8f5',
  '#e6b875',
  '#f28b9c',
];

function formatCompactAxis(value, isCurrency) {
  const num = Number(value || 0);
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1).replace(/\.0$/, '')}م`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}ك`;
  }
  return isCurrency ? `${Math.round(num)}` : `${Math.round(num)}`;
}

/**
 * بناء مسار منحنى ناعم محصور داخل القيم الفعلية دون تجاوز خط الصفر
 */
function buildSmoothPath(points) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX.toFixed(2)} ${p0.y.toFixed(2)}, ${midX.toFixed(2)} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}

export function DailySalesChart({
  dailySales = [],
  sales30Days = [],
  monthlySales = [],
}) {
  const gradId = useId().replace(/:/g, '');
  const [range, setRange] = useState('7d'); // '7d' | '30d' | '6m'
  const [metric, setMetric] = useState('revenue'); // 'revenue' | 'orders'
  const [chartType, setChartType] = useState('area'); // 'area' | 'bar'
  const [hoverIdx, setHoverIdx] = useState(null);

  const series = useMemo(() => {
    if (range === '30d' && sales30Days.length) return sales30Days;
    if (range === '6m' && monthlySales.length) return monthlySales;
    return dailySales;
  }, [range, dailySales, sales30Days, monthlySales]);

  const totals = useMemo(() => {
    return series.reduce(
      (acc, item) => {
        acc.revenue += Number(item.revenue || 0);
        acc.orders += Number(item.orders || 0);
        return acc;
      },
      { revenue: 0, orders: 0 }
    );
  }, [series]);

  const width = 680;
  const height = 240;
  const pad = { top: 20, right: 18, bottom: 34, left: 54 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const rawMax = Math.max(
    ...series.map((d) => Number(metric === 'revenue' ? d.revenue : d.orders) || 0),
    0
  );
  const niceMax = rawMax > 0 ? Math.ceil(rawMax * 1.15) : metric === 'revenue' ? 1000 : 5;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
    ratio: t,
    value: niceMax * t,
    y: pad.top + plotH - t * plotH,
  }));

  const count = Math.max(series.length, 1);
  const slotW = plotW / count;
  const points = series.map((d, idx) => {
    const val = Number(metric === 'revenue' ? d.revenue : d.orders) || 0;
    const x =
      chartType === 'area' && count > 1
        ? pad.left + (idx / (count - 1)) * plotW
        : pad.left + slotW * idx + slotW / 2;
    const y = pad.top + plotH - (val / niceMax) * plotH;
    return { ...d, val, x, y, idx };
  });

  const linePath = buildSmoothPath(points);
  const baselineY = pad.top + plotH;
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(2)} ${baselineY} L ${points[0].x.toFixed(2)} ${baselineY} Z`
      : '';

  const activePoint =
    hoverIdx !== null && points[hoverIdx] ? points[hoverIdx] : null;

  const labelStep = range === '30d' ? 5 : 1;

  return (
    <div className={`display-case ${styles.chartCard}`}>
      <div className="masked-rim" aria-hidden="true" />

      <div className={styles.chartHeader}>
        <div>
          <h2 className={styles.chartTitle}>منحنى المبيعات والطلبات</h2>
          <span className={styles.chartSub}>
            إجمالي الفترة: {formatPrice(totals.revenue)} • {totals.orders} طلب
          </span>
        </div>

        <div className={styles.controlsWrap}>
          <div className={styles.segmented} role="group" aria-label="الفترة الزمنية">
            <button
              type="button"
              className={`${styles.segBtn} ${range === '7d' ? styles.segActive : ''}`}
              onClick={() => {
                setRange('7d');
                setHoverIdx(null);
              }}
            >
              7 أيام
            </button>
            <button
              type="button"
              className={`${styles.segBtn} ${range === '30d' ? styles.segActive : ''}`}
              onClick={() => {
                setRange('30d');
                setHoverIdx(null);
              }}
            >
              30 يوماً
            </button>
            <button
              type="button"
              className={`${styles.segBtn} ${range === '6m' ? styles.segActive : ''}`}
              onClick={() => {
                setRange('6m');
                setHoverIdx(null);
              }}
            >
              6 أشهر
            </button>
          </div>

          <div className={styles.segmented} role="group" aria-label="المقياس">
            <button
              type="button"
              className={`${styles.segBtn} ${metric === 'revenue' ? styles.segActive : ''}`}
              onClick={() => setMetric('revenue')}
            >
              الإيرادات
            </button>
            <button
              type="button"
              className={`${styles.segBtn} ${metric === 'orders' ? styles.segActive : ''}`}
              onClick={() => setMetric('orders')}
            >
              الطلبات
            </button>
          </div>

          <div className={styles.segmented} role="group" aria-label="نوع الرسم">
            <button
              type="button"
              className={`${styles.segBtn} ${chartType === 'area' ? styles.segActive : ''}`}
              onClick={() => setChartType('area')}
            >
              منحنى
            </button>
            <button
              type="button"
              className={`${styles.segBtn} ${chartType === 'bar' ? styles.segActive : ''}`}
              onClick={() => setChartType('bar')}
            >
              أعمدة
            </button>
          </div>
        </div>
      </div>

      <div
        className={styles.svgStage}
        dir="ltr"
        onMouseLeave={() => setHoverIdx(null)}
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className={styles.svgCanvas}
          role="img"
          aria-label="رسم بياني للمبيعات والطلبات"
        >
          <defs>
            <linearGradient id={`area-${gradId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff0cc" stopOpacity="0.42" />
              <stop offset="55%" stopColor="#ae9357" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#ae9357" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id={`bar-${gradId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff0cc" />
              <stop offset="50%" stopColor="#ae9357" />
              <stop offset="100%" stopColor="#5c4924" />
            </linearGradient>
            <linearGradient id={`barActive-${gradId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="45%" stopColor="#fff0cc" />
              <stop offset="100%" stopColor="#ae9357" />
            </linearGradient>
          </defs>

          {/* خطوط الشبكة الأفقية ومحور القيم */}
          {ticks.map((tick) => (
            <g key={tick.ratio}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={tick.y}
                y2={tick.y}
                stroke={tick.ratio === 0 ? '#2e3038' : '#1c1d22'}
                strokeDasharray={tick.ratio === 0 ? undefined : '4 4'}
                strokeWidth="1"
              />
              <text
                x={pad.left - 10}
                y={tick.y + 4}
                textAnchor="end"
                className={styles.axisText}
              >
                {formatCompactAxis(tick.value, metric === 'revenue')}
              </text>
            </g>
          ))}

          {/* خط المؤشر الرأسي عند التمرير */}
          {activePoint && (
            <line
              x1={activePoint.x}
              x2={activePoint.x}
              y1={pad.top}
              y2={baselineY}
              stroke="rgba(255, 240, 204, 0.3)"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          )}

          {/* الرسم البياني: منحنى مساحي أو أعمدة */}
          {chartType === 'area' ? (
            <>
              {areaPath && (
                <path d={areaPath} fill={`url(#area-${gradId})`} />
              )}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#e5c782"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              {points.map((pt) => {
                const isActive = hoverIdx === pt.idx;
                return (
                  <g key={pt.dateKey}>
                    {(pt.val > 0 || isActive || count <= 10) && (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isActive ? 5.5 : count > 15 ? 2.2 : 3.6}
                        fill={isActive ? '#fff0cc' : '#ae9357'}
                        stroke="#0b0c0e"
                        strokeWidth={isActive ? 2 : 1.5}
                      />
                    )}
                  </g>
                );
              })}
            </>
          ) : (
            points.map((pt) => {
              const barW = Math.min(Math.max(slotW * 0.56, 6), 34);
              const barH = Math.max(baselineY - pt.y, pt.val > 0 ? 4 : 2);
              const isActive = hoverIdx === pt.idx;
              return (
                <rect
                  key={pt.dateKey}
                  x={pt.x - barW / 2}
                  y={baselineY - barH}
                  width={barW}
                  height={barH}
                  rx={Math.min(6, barW / 2)}
                  fill={
                    pt.val === 0
                      ? 'rgba(255,255,255,0.06)'
                      : isActive
                        ? `url(#barActive-${gradId})`
                        : `url(#bar-${gradId})`
                  }
                  opacity={hoverIdx === null || isActive ? 1 : 0.55}
                />
              );
            })
          )}

          {/* تسميات المحور السيني */}
          {points.map((pt, i) => {
            const showLabel =
              i % labelStep === 0 || i === points.length - 1;
            if (!showLabel) return null;
            return (
              <text
                key={`lbl-${pt.dateKey}`}
                x={pt.x}
                y={height - 10}
                textAnchor="middle"
                className={`${styles.axisText} ${
                  hoverIdx === pt.idx ? styles.axisTextActive : ''
                }`}
              >
                {pt.label}
              </text>
            );
          })}

          {/* مناطق تفاعلية غير مرئية للتمرير والضغط */}
          {points.map((pt) => {
            const hitW = count > 1 ? plotW / count : plotW;
            const hitX =
              chartType === 'area' && count > 1
                ? Math.max(pad.left, pt.x - hitW / 2)
                : pad.left + slotW * pt.idx;
            return (
              <rect
                key={`hit-${pt.dateKey}`}
                x={hitX}
                y={pad.top}
                width={hitW}
                height={plotH}
                fill="transparent"
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setHoverIdx(pt.idx)}
                onFocus={() => setHoverIdx(pt.idx)}
              />
            );
          })}
        </svg>

        {activePoint && (
          <div
            className={styles.floatingTooltip}
            dir="rtl"
            style={{
              left: `${Math.min(Math.max((activePoint.x / width) * 100, 14), 86)}%`,
            }}
          >
            <div className={styles.tooltipDate}>
              {activePoint.fullLabel || activePoint.label}
            </div>
            <div className={styles.tooltipRow}>
              <span>الإيرادات:</span>
              <strong>{formatPrice(activePoint.revenue)}</strong>
            </div>
            <div className={styles.tooltipRow}>
              <span>الطلبات:</span>
              <strong>{activePoint.orders} طلب</strong>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function OrderStatusChart({ statusCounts = {}, totalOrders = 0 }) {
  const [activeKey, setActiveKey] = useState(null);
  const safeTotal = Math.max(totalOrders, 1);

  const radius = 66;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;

  let cumulativePct = 0;
  const segments = ORDER_STATUS_LIST.map((st) => {
    const count = statusCounts[st.key] || 0;
    const ratio = totalOrders > 0 ? count / safeTotal : 0;
    const pct = Math.round(ratio * 100);
    const dashLength = ratio * circumference;
    const dashOffset = -cumulativePct * circumference;
    cumulativePct += ratio;
    return {
      ...st,
      count,
      pct,
      color: STATUS_COLORS[st.key] || '#ae9357',
      dashLength,
      dashOffset,
    };
  });

  const activeSegment = segments.find((s) => s.key === activeKey) || null;

  return (
    <div className={`display-case ${styles.chartCard}`}>
      <div className="masked-rim" aria-hidden="true" />

      <div className={styles.chartHeader}>
        <div>
          <h2 className={styles.chartTitle}>توزيع حالات الطلبات</h2>
          <span className={styles.chartSub}>إجمالي {totalOrders} طلب مسجل</span>
        </div>
      </div>

      <div className={styles.donutWrap}>
        <div className={styles.donutBox}>
          <svg
            viewBox="0 0 180 180"
            className={styles.donutSvg}
            role="img"
            aria-label="مخطط دائري لتوزيع حالات الطلبات"
          >
            {/* الحلقة الخلفية */}
            <circle
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              stroke="rgba(255, 255, 255, 0.06)"
              strokeWidth={strokeWidth}
            />

            {totalOrders > 0 &&
              segments.map((seg) => {
                if (seg.count === 0) return null;
                const isActive = activeKey === seg.key;
                const isDimmed = activeKey !== null && !isActive;
                return (
                  <circle
                    key={seg.key}
                    cx="90"
                    cy="90"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={isActive ? strokeWidth + 4 : strokeWidth}
                    strokeDasharray={`${seg.dashLength} ${circumference}`}
                    strokeDashoffset={seg.dashOffset}
                    transform="rotate(-90 90 90)"
                    opacity={isDimmed ? 0.32 : 1}
                    style={{
                      cursor: 'pointer',
                      transition: 'opacity 0.2s ease, stroke-width 0.2s ease',
                    }}
                    onMouseEnter={() => setActiveKey(seg.key)}
                    onMouseLeave={() => setActiveKey(null)}
                  />
                );
              })}
          </svg>

          <div className={styles.donutCenter}>
            {activeSegment ? (
              <>
                <span className={styles.donutCenterLabel}>{activeSegment.label}</span>
                <strong
                  className={styles.donutCenterValue}
                  style={{ color: activeSegment.color }}
                >
                  {activeSegment.count}
                </strong>
                <span className={styles.donutCenterPct}>{activeSegment.pct}%</span>
              </>
            ) : (
              <>
                <span className={styles.donutCenterLabel}>إجمالي الطلبات</span>
                <strong className={`metallic-numeral ${styles.donutCenterValue}`}>
                  {totalOrders}
                </strong>
                <span className={styles.donutCenterPct}>100%</span>
              </>
            )}
          </div>
        </div>

        <div className={styles.legendList}>
          {segments.map((seg) => {
            const isActive = activeKey === seg.key;
            return (
              <div
                key={seg.key}
                className={`${styles.legendRow} ${isActive ? styles.legendActive : ''}`}
                onMouseEnter={() => setActiveKey(seg.key)}
                onMouseLeave={() => setActiveKey(null)}
              >
                <div className={styles.legendLeft}>
                  <span
                    className={styles.legendDot}
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className={styles.legendName}>{seg.label}</span>
                </div>
                <div className={styles.legendRight}>
                  <strong>{seg.count}</strong>
                  <span className={styles.legendPct}>{seg.pct}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function CategorySalesChart({ categorySales = [] }) {
  const [mode, setMode] = useState('soldCount'); // 'soldCount' | 'revenue'
  const [hoverId, setHoverId] = useState(null);

  const totalMetric = useMemo(() => {
    return categorySales.reduce(
      (sum, c) => sum + Number(mode === 'soldCount' ? c.soldCount : c.revenue || 0),
      0
    );
  }, [categorySales, mode]);

  const maxVal = Math.max(
    ...categorySales.map((c) => Number(mode === 'soldCount' ? c.soldCount : c.revenue) || 0),
    1
  );

  return (
    <div className={`display-case ${styles.chartCard}`}>
      <div className="masked-rim" aria-hidden="true" />

      <div className={styles.chartHeader}>
        <div>
          <h2 className={styles.chartTitle}>أداء الأقسام</h2>
          <span className={styles.chartSub}>
            {mode === 'soldCount'
              ? `إجمالي الوحدات المباعة: ${totalMetric} قطعة`
              : `قيمة المبيعات التقديرية: ${formatPrice(totalMetric)}`}
          </span>
        </div>

        <div className={styles.segmented} role="group" aria-label="عرض الأقسام">
          <button
            type="button"
            className={`${styles.segBtn} ${mode === 'soldCount' ? styles.segActive : ''}`}
            onClick={() => setMode('soldCount')}
          >
            الوحدات
          </button>
          <button
            type="button"
            className={`${styles.segBtn} ${mode === 'revenue' ? styles.segActive : ''}`}
            onClick={() => setMode('revenue')}
          >
            القيمة
          </button>
        </div>
      </div>

      {categorySales.length === 0 ? (
        <div className={styles.emptyChart}>لا توجد بيانات أقسام بعد.</div>
      ) : (
        <div className={styles.hbarList}>
          {categorySales.map((cat, idx) => {
            const val = Number(mode === 'soldCount' ? cat.soldCount : cat.revenue) || 0;
            const widthPct = val > 0 ? Math.max((val / maxVal) * 100, 6) : 2;
            const sharePct =
              totalMetric > 0 ? Math.round((val / totalMetric) * 100) : 0;
            const color = CATEGORY_PALETTE[idx % CATEGORY_PALETTE.length];
            const isActive = hoverId === cat._id;

            return (
              <div
                key={cat._id}
                className={`${styles.hbarItem} ${isActive ? styles.hbarActive : ''}`}
                onMouseEnter={() => setHoverId(cat._id)}
                onMouseLeave={() => setHoverId(null)}
              >
                <div className={styles.hbarTop}>
                  <div className={styles.hbarLabelWrap}>
                    <span
                      className={styles.legendDot}
                      style={{ backgroundColor: color }}
                    />
                    <span className={styles.hbarName}>{cat.name}</span>
                    <span className={styles.hbarMeta}>({cat.productCount} صنف)</span>
                  </div>
                  <div className={styles.hbarValue}>
                    <strong>
                      {mode === 'soldCount' ? `${val} وحدة` : formatPrice(val)}
                    </strong>
                    <span className={styles.legendPct}>{sharePct}%</span>
                  </div>
                </div>
                <div className={styles.hbarTrack}>
                  <div
                    className={styles.hbarFill}
                    style={{
                      width: `${widthPct}%`,
                      background: `linear-gradient(90deg, ${color}88 0%, ${color} 100%)`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function TopProductsChart({ topProducts = [] }) {
  const [hoverId, setHoverId] = useState(null);
  const maxSold = Math.max(...topProducts.map((p) => Number(p.soldCount || 0)), 1);

  return (
    <div className={`display-case ${styles.chartCard}`}>
      <div className="masked-rim" aria-hidden="true" />

      <div className={styles.chartHeader}>
        <div>
          <h2 className={styles.chartTitle}>أكثر الأصناف مبيعاً</h2>
          <span className={styles.chartSub}>مقارنة أعلى 5 أصناف حسب الكمية المباعة</span>
        </div>
      </div>

      {topProducts.length === 0 ? (
        <div className={styles.emptyChart}>لا توجد بيانات مبيعات مسجلة حتى الآن.</div>
      ) : (
        <div className={styles.hbarList}>
          {topProducts.map((product, idx) => {
            const sold = Number(product.soldCount || 0);
            const estRevenue = sold * Number(product.price || 0);
            const widthPct = sold > 0 ? Math.max((sold / maxSold) * 100, 8) : 2;
            const isActive = hoverId === product._id;

            return (
              <div
                key={product._id}
                className={`${styles.hbarItem} ${isActive ? styles.hbarActive : ''}`}
                onMouseEnter={() => setHoverId(product._id)}
                onMouseLeave={() => setHoverId(null)}
              >
                <div className={styles.hbarTop}>
                  <div className={styles.hbarLabelWrap}>
                    <span className={styles.rankBadge}>#{idx + 1}</span>
                    <span className={styles.hbarName}>{product.name}</span>
                  </div>
                  <div className={styles.hbarValue}>
                    <strong>{sold} وحدة</strong>
                    <span className={styles.legendPct}>{formatPrice(estRevenue)}</span>
                  </div>
                </div>
                <div className={styles.hbarTrack}>
                  <div
                    className={styles.hbarFill}
                    style={{
                      width: `${widthPct}%`,
                      background:
                        idx === 0
                          ? 'linear-gradient(90deg, #ae9357 0%, #fff0cc 100%)'
                          : 'linear-gradient(90deg, #5c4924 0%, #cc9166 100%)',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
