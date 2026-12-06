'use client';

import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/components/common/LanguageContext';
import styles from './LocationPicker.module.css';

/**
 * حقل إدخال العنوان مع الإكمال التلقائي للأماكن المتاحة (Nominatim / Photon)
 * يُظهر اقتراحات حقيقية أثناء الكتابة ويلزم باختيار أحد الأماكن المقترحة
 */
export default function LocationPicker({ value, onChange }) {
  const { lang } = useLanguage();
  const isEn = lang === 'en';

  const rootRef = useRef(null);
  const [inputText, setInputText] = useState(value?.formattedAddress || '');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // مزامنة نص الحقل إذا تم تحميل عنوان محفوظ مسبقاً
  useEffect(() => {
    if (value?.formattedAddress && value?.locationToken) {
      setInputText((prev) => (prev ? prev : value.formattedAddress));
    }
  }, [value?.formattedAddress, value?.locationToken]);

  useEffect(() => {
    const onPointerDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  const isSelectedExact = Boolean(
    value?.locationToken &&
      value?.formattedAddress &&
      inputText.trim() === value.formattedAddress.trim()
  );

  useEffect(() => {
    const q = inputText.trim();
    if (q.length < 2 || isSelectedExact) {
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
          setDropdownOpen(true);
        }
      } catch (err) {
        if (err?.name !== 'AbortError') setResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [inputText, lang, isSelectedExact]);

  const handleInputChange = (e) => {
    const nextText = e.target.value;
    setInputText(nextText);
    setDropdownOpen(true);

    // عند تعديل النص يدوياً، يُمسح التوثيق حتى يختار العميل مكاناً من القائمة
    if (value?.locationToken) {
      onChange?.({
        formattedAddress: '',
        lat: null,
        lng: null,
        locationToken: '',
        buildingDetails: value?.buildingDetails || '',
      });
    }
  };

  const handleSelectSuggestion = (item) => {
    setInputText(item.formattedAddress);
    setResults([]);
    setDropdownOpen(false);
    onChange?.({
      formattedAddress: item.formattedAddress,
      lat: item.lat,
      lng: item.lng,
      locationToken: item.locationToken,
      buildingDetails: value?.buildingDetails || '',
    });
  };

  return (
    <div ref={rootRef} className={styles.pickerRoot}>
      <div className={styles.searchWrap}>
        <input
          type="text"
          autoComplete="off"
          className="field-input"
          placeholder={
            isEn
              ? 'Type your area or street to choose from suggestions...'
              : 'اكتب اسم المنطقة أو الشارع واختر من الأماكن المتاحة...'
          }
          value={inputText}
          onFocus={() => {
            if (results.length > 0) setDropdownOpen(true);
          }}
          onChange={handleInputChange}
          aria-label={isEn ? 'Street and area autocomplete' : 'البحث واختيار العنوان'}
        />
        {searching && <span className={styles.searchSpinner} aria-hidden="true" />}

        {dropdownOpen && inputText.trim().length >= 2 && !isSelectedExact && (
          <div className={styles.suggestions} role="listbox">
            {results.length > 0 ? (
              results.map((item, idx) => (
                <button
                  key={`${item.lat}-${item.lng}-${idx}`}
                  type="button"
                  role="option"
                  onClick={() => handleSelectSuggestion(item)}
                  className={styles.suggestionItem}
                >
                  {item.formattedAddress}
                </button>
              ))
            ) : !searching ? (
              <div className={styles.emptyHint}>
                {isEn
                  ? 'No matching places found — try typing the district or main street name.'
                  : 'لم يتم العثور على أماكن مطابقة — جرّب كتابة اسم الحي أو الشارع الرئيسي.'}
              </div>
            ) : null}
          </div>
        )}
      </div>

      {isSelectedExact ? (
        <div className={styles.verifiedBox}>
          <span className={styles.verifiedTag}>
            {isEn ? '✓ Selected Address:' : '✓ تم اختيار العنوان:'}
          </span>
          <span style={{ flex: 1 }}>{value.formattedAddress}</span>
        </div>
      ) : (
        <p className={styles.hintText}>
          {isEn
            ? 'Start typing your district or street, then click a suggested location from the list.'
            : 'ابدأ بكتابة اسم الحي أو الشارع ثم اضغط لاختيار أحد العناوين المقترحة من القائمة.'}
        </p>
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
