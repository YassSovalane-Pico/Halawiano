'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_STORE_SETTINGS,
  calculateOrderBenefits,
} from '@/lib/offers';

const CartContext = createContext(null);
const CART_STORAGE_KEY = 'halawiano_cart';

/**
 * سياق السلة (Cart Context)
 * يحفظ المنتجات محلياً ويحسب الخصومات والهدايا التلقائية وفق إعدادات المتجر
 */
export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_STORE_SETTINGS);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // تجاهل أي بيانات تالفة
    } finally {
      setIsReady(true);
    }
  }, []);

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch('/api/settings', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data.settings) setSettings(data.settings);
        }
      } catch {
        // الإبقاء على الإعدادات الافتراضية
      }
    }
    loadSettings();
  }, []);

  useEffect(() => {
    if (!isReady) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // تجاهل أخطاء التخزين
    }
  }, [items, isReady]);

  const addItem = (product, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.productId === product._id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product._id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product._id,
          name: product.name,
          price: Number(product.price),
          image: product.image || '',
          quantity,
        },
      ];
    });
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      )
    );
  };

  const removeItem = (productId) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const benefits = useMemo(
    () => calculateOrderBenefits({ items, settings }),
    [items, settings]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        settings,
        isReady,
        totalCount: benefits.totalQty,
        subtotalAmount: benefits.subtotalAmount,
        discountPct: benefits.discountPct,
        discountAmount: benefits.discountAmount,
        discountLabel: benefits.discountLabel,
        freeGift: benefits.freeGift,
        freeGiftWrap: benefits.freeGiftWrap,
        totalAmount: benefits.totalAmount,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return ctx;
}
