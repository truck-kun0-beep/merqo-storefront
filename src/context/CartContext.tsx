import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { storeApi } from '../api/client';
import { useStoreConfig } from '../api/queries';
import type { CartQuoteResponse } from '../api/schemas';
import { CartContext, type CartContextValue, type StoredCartItem } from './cartContextInstance';

const CART_STORAGE_KEY = 'merqo_storefront_cart_v1';
const DELIVERY_STORAGE_KEY = 'merqo_storefront_delivery_v1';

function readStoredCart(): StoredCartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is StoredCartItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.variantId === 'string' &&
        typeof item.quantity === 'number' &&
        item.quantity > 0,
    );
  } catch {
    return [];
  }
}

function readStoredDelivery(): string {
  try {
    return window.localStorage.getItem(DELIVERY_STORAGE_KEY) ?? 'DHAKA_STANDARD';
  } catch {
    return 'DHAKA_STANDARD';
  }
}

const EMPTY_QUOTE: CartQuoteResponse = {
  lines: [],
  subtotal: 0,
  discountTotal: 0,
  deliveryCode: 'DHAKA_STANDARD',
  deliveryFee: 0,
  total: 0,
  issues: [],
};

export function CartProvider({ children }: { children: ReactNode }) {
  const { data: config } = useStoreConfig();
  const [items, setItems] = useState<StoredCartItem[]>(readStoredCart);
  const [deliveryCode, setDeliveryCodeState] = useState<string>(readStoredDelivery);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const effectiveDeliveryCode = useMemo(() => {
    if (!config?.deliveryOptions.length) return deliveryCode;
    const exists = config.deliveryOptions.some((opt) => opt.code === deliveryCode);
    return exists ? deliveryCode : config.deliveryOptions[0].code;
  }, [config, deliveryCode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const setDeliveryCode = useCallback((code: string) => {
    setDeliveryCodeState(code);
    try {
      window.localStorage.setItem(DELIVERY_STORAGE_KEY, code);
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const addItem = useCallback(
    (variantId: string, quantity = 1, options?: { openDrawer?: boolean }) => {
      const qtyToAdd = Math.max(1, Math.min(10, Math.floor(quantity)));
      setItems((prev) => {
        const existing = prev.find((item) => item.variantId === variantId);
        if (existing) {
          return prev.map((item) =>
            item.variantId === variantId
              ? { ...item, quantity: Math.min(10, item.quantity + qtyToAdd) }
              : item,
          );
        }
        return [...prev, { variantId, quantity: qtyToAdd }];
      });
      if (options?.openDrawer !== false) {
        setIsDrawerOpen(true);
      }
    },
    [],
  );

  const updateQuantity = useCallback((variantId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.variantId !== variantId));
      return;
    }
    const clamped = Math.min(10, Math.floor(quantity));
    setItems((prev) =>
      prev.map((item) => (item.variantId === variantId ? { ...item, quantity: clamped } : item)),
    );
  }, []);

  const removeItem = useCallback((variantId: string) => {
    setItems((prev) => prev.filter((item) => item.variantId !== variantId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const quoteQuery = useQuery({
    queryKey: ['store', 'cart-quote', items, effectiveDeliveryCode],
    queryFn: () =>
      items.length === 0
        ? Promise.resolve({ ...EMPTY_QUOTE, deliveryCode: effectiveDeliveryCode })
        : storeApi.quoteCart({ items, deliveryCode: effectiveDeliveryCode }),
    staleTime: 0,
  });

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      deliveryCode: effectiveDeliveryCode,
      setDeliveryCode,
      totalCount,
      isDrawerOpen,
      openDrawer: () => setIsDrawerOpen(true),
      closeDrawer: () => setIsDrawerOpen(false),
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      quote: items.length === 0 ? { ...EMPTY_QUOTE, deliveryCode: effectiveDeliveryCode } : quoteQuery.data,
      isQuoting: items.length > 0 && quoteQuery.isFetching,
      quoteError: quoteQuery.error instanceof Error ? quoteQuery.error : null,
      refetchQuote: () => {
        void quoteQuery.refetch();
      },
    }),
    [
      items,
      effectiveDeliveryCode,
      setDeliveryCode,
      totalCount,
      isDrawerOpen,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      quoteQuery,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
