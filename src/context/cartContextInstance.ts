import { createContext, useContext } from 'react';
import type { CartQuoteResponse } from '../api/schemas';

export interface StoredCartItem {
  variantId: string;
  quantity: number;
}

export interface CartContextValue {
  items: StoredCartItem[];
  deliveryCode: string;
  setDeliveryCode: (code: string) => void;
  totalCount: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (variantId: string, quantity?: number, options?: { openDrawer?: boolean }) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  quote: CartQuoteResponse | undefined;
  isQuoting: boolean;
  quoteError: Error | null;
  refetchQuote: () => void;
}

export const CartContext = createContext<CartContextValue | null>(null);

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
