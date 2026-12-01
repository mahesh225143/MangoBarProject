import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import type { Product } from '../data/products';
import { SITE_CONFIG } from '../data/siteConfig';

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface UpiPaymentRecord {
  status: 'done';
  orderRef: string;
  utr: string;
  amount: number;
  hasScreenshot: boolean;
  screenshotName?: string;
  screenshotFile?: File | null;
  paidAt: string;
}

export interface DeliveryDetails {
  customerName: string;
  phoneNumber: string;
  address: string;
  landmark: string;
  instructions: string;
}

export const EMPTY_DELIVERY_DETAILS: DeliveryDetails = {
  customerName: '',
  phoneNumber: '',
  address: '',
  landmark: '',
  instructions: '',
};

export interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  upiPayment: UpiPaymentRecord | null;
  deliveryDetails: DeliveryDetails;
  isDrawerOpen: boolean;
  lastAddedProductId: string | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  changeQuantityByDelta: (product: Product, delta: number) => void;
  clearCart: () => void;
  getItemQuantity: (productId: string) => number;
  setDeliveryDetails: (
    updater: DeliveryDetails | ((prev: DeliveryDetails) => DeliveryDetails)
  ) => void;
  markUpiPaymentDone: (details: {
    orderRef: string;
    utr: string;
    amount: number;
    hasScreenshot: boolean;
    screenshotName?: string;
    screenshotFile?: File | null;
  }) => void;
  resetUpiPayment: () => void;
}

const LEGACY_CART_STORAGE_KEY = 'mango_bar_cart_v2';

export const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [lastAddedProductId, setLastAddedProductId] = useState<string | null>(null);
  const [upiPayment, setUpiPayment] = useState<UpiPaymentRecord | null>(null);
  const [deliveryDetails, setDeliveryDetails] = useState<DeliveryDetails>(
    EMPTY_DELIVERY_DETAILS
  );

  useEffect(() => {
    try {
      window.localStorage.removeItem(LEGACY_CART_STORAGE_KEY);
    } catch {
      // Ignore storage access errors cleanly
    }

    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        setItems([]);
        setUpiPayment(null);
      }
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, []);

  useEffect(() => {
    if (items.length === 0) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue =
        'Refreshing will clear the items currently in your Mango Bar cart. Continue?';
      return e.returnValue;
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [items.length]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const toggleDrawer = useCallback(() => setIsDrawerOpen((prev) => !prev), []);

  const addToCart = useCallback((product: Product, quantity = 1) => {
    if (quantity <= 0) return;
    setItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, product, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    setUpiPayment(null);
    setLastAddedProductId(product.id);
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setUpiPayment(null);
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.product.id !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  }, []);

  const changeQuantityByDelta = useCallback((product: Product, delta: number) => {
    setUpiPayment(null);
    setItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      const currentQty = existing ? existing.quantity : 0;
      const nextQty = Math.max(0, currentQty + delta);
      if (nextQty === 0) {
        return prev.filter((item) => item.product.id !== product.id);
      }
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, product, quantity: nextQty } : item
        );
      }
      return [...prev, { product, quantity: nextQty }];
    });
  }, []);

  useEffect(() => {
    if (!lastAddedProductId) return;
    const timer = window.setTimeout(() => setLastAddedProductId(null), 1400);
    return () => window.clearTimeout(timer);
  }, [lastAddedProductId]);

  const removeFromCart = useCallback((productId: string) => {
    setUpiPayment(null);
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setUpiPayment(null);
  }, []);

  const markUpiPaymentDone = useCallback(
    ({
      orderRef,
      utr,
      amount,
      hasScreenshot,
      screenshotName,
      screenshotFile,
    }: {
      orderRef: string;
      utr: string;
      amount: number;
      hasScreenshot: boolean;
      screenshotName?: string;
      screenshotFile?: File | null;
    }) => {
      setUpiPayment({
        status: 'done',
        orderRef,
        utr: utr.trim(),
        amount,
        hasScreenshot,
        screenshotName,
        screenshotFile: screenshotFile ?? null,
        paidAt: new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      });
    },
    []
  );

  const resetUpiPayment = useCallback(() => {
    setUpiPayment(null);
  }, []);

  const getItemQuantity = useCallback(
    (productId: string) =>
      items.find((item) => item.product.id === productId)?.quantity ?? 0,
    [items]
  );

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [items]
  );

  const deliveryFee = items.length > 0 ? SITE_CONFIG.deliveryFee : 0;
  const total = subtotal + deliveryFee;

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems,
      subtotal,
      deliveryFee,
      total,
      upiPayment,
      deliveryDetails,
      isDrawerOpen,
      lastAddedProductId,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addToCart,
      removeFromCart,
      updateQuantity,
      changeQuantityByDelta,
      clearCart,
      getItemQuantity,
      setDeliveryDetails,
      markUpiPaymentDone,
      resetUpiPayment,
    }),
    [
      items,
      totalItems,
      subtotal,
      deliveryFee,
      total,
      upiPayment,
      deliveryDetails,
      isDrawerOpen,
      lastAddedProductId,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addToCart,
      removeFromCart,
      updateQuantity,
      changeQuantityByDelta,
      clearCart,
      getItemQuantity,
      markUpiPaymentDone,
      resetUpiPayment,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
