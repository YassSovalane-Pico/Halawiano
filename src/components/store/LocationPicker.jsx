'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { useLanguage } from '@/components/common/LanguageContext';
import styles from './LocationPicker.module.css';

const DEFAULT_CENTER = [30.0444, 31.2357]; // وسط القاهرة

/**
 * أداة تحديد الموقع الجغرافي المعتمدة (OpenStreetMap + Leaflet + GPS)
 * تمنع كتابة عناوين عشوائية وتُلزم باختيار نقطة حقيقية من البحث أو الخريطة أو GPS
 */
export default function LocationPicker({ value, onChange }) {
  const { lang } = useLanguage();
  const isEn = lang === 'en';

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const valueRef = useRef(value);
  onChangeRef.current = onChange;
  valueRef.current = value;

  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState([]);
  const [locatingGps, setLocatingGps] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [reversing, setReversing] = useState(false);

  const reverseLookup = useCallback(
    async (lat, lng) => {
      setReversing(true);
      setGeoError('');
      try {
        const res = await fetch(
          `/api/location/reverse?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(
            lng
          )}&lang=${lang}`,
          { cache: 'no-store' }
        );
        const data = await res.json();
        if (res.ok && data.location) {
          onChangeRef.current?.({
            formattedAddress: data.location.formattedAddress,
            lat: data.location.lat,
            lng: data.location.lng,
            locationToken: data.location.locationToken,
            buildingDetails: valueRef.current?.buildingDetails || '',
          });
        }
      } catch {
        setGeoError(
          isEn
            ? 'Could not resolve street name, please try again.'
            : 'تعذر جلب اسم الشارع حالياً، يرجى المحاولة مرة أخرى.'
        );
      } finally {
        setReversing(false);
      }
    },
    [lang, isEn]
  );

  // تهيئة خريطة Leaflet الداكنة مع دبوس ذهبي قابل للسحب والنقر
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    let cancelled = false;
    let map;

    async function initMap() {
      const L = (await import('leaflet')).default;
      if (cancelled || !container) return;

      const hasCoords =
        Number.isFinite(Number(valueRef.current?.lat)) &&
        Number.isFinite(Number(valueRef.current?.lng));
      const startLat = hasCoords ? Number(valueRef.current.lat) : DEFAULT_CENTER[0];
      const startLng = hasCoords ? Number(valueRef.current.lng) : DEFAULT_CENTER[1];

      map = L.map(container, {
        center: [startLat, startLng],
        zoom: hasCoords ? 15 : 12,
        zoomControl: true,
      });

      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
        maxZoom: 19,
      }).addTo(map);

      const pinIcon = L.divIcon({
        className: '',
        iconSize: [34, 42],
        iconAnchor: [17, 40],
        html: `<svg width="34" height="42" viewBox="0 0 34 42" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M17 1C8.7 1 2 7.7 2 16c0 10.7 15 25 15 25s15-14.3 15-25C32 7.7 25.3 1 17 1z" fill="#ae9357" stroke="#fff0cc" stroke-width="2"/>
          <circle cx="17" cy="16" r="5.5" fill="#0b0c0e"/>
        </svg>`,
      });

      const marker = L.marker([startLat, startLng], {
        draggable: true,
        icon: pinIcon,
      }).addTo(map);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        reverseLookup(pos.lat, pos.lng);
      });

      map.on('click', (e) => {
        marker.setLatLng(e.latlng);
        reverseLookup(e.latlng.lat, e.latlng.lng);
      });

      mapInstanceRef.current = map;
      markerRef.current = marker;
    }

    initMap();

    return () => {
      cancelled = true;
      if (map) {
        map.remove();
      }
      mapInstanceRef.current = null;
      markerRef.current = null;
    };
  }, [reverseLookup]);

  // مزامنة الدبوس عند تغير الإحداثيات من البحث أو GPS
  useEffect(() => {
    const map = mapInstanceRef.current;
    const marker = markerRef.current;
    const lat = Number(value?.lat);
    const lng = Number(value?.lng);
    if (map && marker && Number.isFinite(lat) && Number.isFinite(lng)) {
      marker.setLatLng([lat, lng]);
      map.setView([lat, lng], Math.max(map.getZoom(), 15), { animate: true });
    }
  }, [value?.lat, value?.lng]);

  // بحث الأماكن بتأخير خفيف (350ms) عبر خادم الموقع
  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/location/search?q=${encodeURIComponent(q)}&lang=${lang}`,
          { signal: controller.signal, cache: 'no-store' }
        );
        const data = await res.json();
        if (res.ok) {
          setResults(Array.isArray(data.results) ? data.results : []);
        }
      } catch (err) {
        if (err?.name !== 'AbortError') setResults([]);
      } finally {
        setSearching(false);
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, lang]);

  const handleSelectSuggestion = (item) => {
    setResults([]);
    setSearchQuery('');
    setGeoError('');
    onChange?.({
      formattedAddress: item.formattedAddress,
      lat: item.lat,
      lng: item.lng,
      locationToken: item.locationToken,
      buildingDetails: value?.buildingDetails || '',
    });
  };

  const handleUseGps = () => {
    setGeoError('');
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoError(
        isEn
          ? 'Geolocation is not supported in this browser.'
          : 'المتصفح لا يدعم تحديد الموقع التلقائي.'
      );
      return;
    }

    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        await reverseLookup(latitude, longitude);
        setLocatingGps(false);
      },
      () => {
        setLocatingGps(false);
        setGeoError(
          isEn
            ? 'Location access denied. Please pick your address on the map or search above.'
            : 'تعذر الوصول لموقعك؛ يرجى تفعيل إذن الموقع أو الاختيار من الخريطة والبحث.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const hasVerifiedLocation = Boolean(
    value?.formattedAddress &&
      Number.isFinite(Number(value?.lat)) &&
      Number.isFinite(Number(value?.lng)) &&
      value?.locationToken
  );

  return (
    <div className={styles.pickerRoot}>
      <div className={styles.controlsRow}>
        <div className={styles.searchWrap}>
          <input
            type="search"
            className="field-input"
            placeholder={
              isEn
                ? 'Search street, area, or landmark in Egypt...'
                : 'ابحث باسم الشارع أو الحي أو أقرب معلم...'
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label={isEn ? 'Search address' : 'البحث عن العنوان'}
          />
          {searching && <span className={styles.searchSpinner} aria-hidden="true" />}

          {results.length > 0 && (
            <div className={styles.suggestions} role="listbox">
              {results.map((item, idx) => (
                <button
                  key={`${item.lat}-${item.lng}-${idx}`}
                  type="button"
                  role="option"
                  onClick={() => handleSelectSuggestion(item)}
                  className={styles.suggestionItem}
                >
                  {item.formattedAddress}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleUseGps}
          disabled={locatingGps || reversing}
          className={`btn btn-secondary ${styles.gpsBtn}`}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
            <circle cx="12" cy="12" r="8" />
          </svg>
          <span>
            {locatingGps || reversing
              ? isEn
                ? 'Locating...'
                : 'جاري التحديد...'
              : isEn
                ? 'Use My GPS'
                : 'تحديد موقعي (GPS)'}
          </span>
        </button>
      </div>

      <div className={styles.mapShell}>
        <div ref={mapContainerRef} className={styles.mapCanvas} />
        <span className={styles.mapHintOverlay}>
          {isEn
            ? 'Click or drag the golden pin to set exact delivery location'
            : 'اضغط على الخريطة أو اسحب الدبوس الذهبي لتحديد موقعك بدقة'}
        </span>
      </div>

      {geoError && <p className={styles.geoError}>{geoError}</p>}

      {hasVerifiedLocation ? (
        <div className={styles.verifiedBox}>
          <span className={styles.verifiedTag}>
            {isEn ? '✓ Verified Location:' : '✓ عنوان موثق:'}
          </span>
          <span style={{ flex: 1 }}>{value.formattedAddress}</span>
        </div>
      ) : (
        <div className={styles.unverifiedBox}>
          {isEn
            ? 'Please search for your street, tap the map, or use GPS to select a verified location.'
            : 'يرجى اختيار موقعك عبر البحث أو الضغط على الخريطة أو زر GPS لتوثيق العنوان.'}
        </div>
      )}

      <div className="field-group">
        <label htmlFor="loc-building-details" className="field-label">
          {isEn
            ? 'Building / Floor / Apartment (optional)'
            : 'تفاصيل إضافية: رقم العمارة / الدور / الشقة (اختياري)'}
        </label>
        <input
          id="loc-building-details"
          type="text"
          className="field-input"
          maxLength={120}
          placeholder={
            isEn ? 'e.g. Bldg 14, 3rd floor, Apt 6' : 'مثال: عمارة 14، الدور الثالث، شقة 6'
          }
          value={value?.buildingDetails || ''}
          onChange={(e) =>
            onChange?.({
              ...(value || {}),
              buildingDetails: e.target.value,
            })
          }
        />
      </div>
    </div>
  );
}
