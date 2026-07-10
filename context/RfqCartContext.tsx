// context/RfqCartContext.tsx
// ─────────────────────────────────────────────────────────────
// Global RFQ cart state using React Context + useReducer.
// Wrap the root layout with <RfqCartProvider> so every page
// and component can read/update the cart.
// ─────────────────────────────────────────────────────────────

'use client';

import {
  createContext,
  useContext,
  useReducer,
  useCallback,
  ReactNode,
} from 'react';
import type { InventoryItem } from '@/lib/supabase';

// ── Types ──────────────────────────────────────────────────

export type CartItem = Pick<InventoryItem, 'id' | 'title' | 'image_url'> & {
  quantity: number;
};

type CartState = {
  items: CartItem[];
};

type CartAction =
  | { type: 'ADD_ITEM';    payload: CartItem }
  | { type: 'REMOVE_ITEM'; payload: string }   // payload = item id
  | { type: 'UPDATE_QUANTITY'; payload: { id: string; quantity: number } }
  | { type: 'CLEAR_CART' };

type CartContextValue = CartState & {
  addItem:    (item: CartItem) => void;
  removeItem: (id: string)    => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart:  ()              => void;
  isInCart:   (id: string)    => boolean;
  itemCount:  number;
};

// ── Reducer ────────────────────────────────────────────────

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM':
      // If item exists, update quantity; otherwise add new item
      const existingIndex = state.items.findIndex(i => i.id === action.payload.id);
      if (existingIndex >= 0) {
        const updatedItems = [...state.items];
        updatedItems[existingIndex] = {
          ...updatedItems[existingIndex],
          quantity: updatedItems[existingIndex].quantity + action.payload.quantity
        };
        return { items: updatedItems };
      }
      return { items: [...state.items, action.payload] };

    case 'REMOVE_ITEM':
      return { items: state.items.filter(i => i.id !== action.payload) };

    case 'UPDATE_QUANTITY':
      return {
        items: state.items.map(i =>
          i.id === action.payload.id
            ? { ...i, quantity: action.payload.quantity }
            : i
        )
      };

    case 'CLEAR_CART':
      return { items: [] };

    default:
      return state;
  }
}

// ── Context ────────────────────────────────────────────────

const RfqCartContext = createContext<CartContextValue | null>(null);

export function RfqCartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });

  const addItem = useCallback((item: CartItem) => {
    dispatch({ type: 'ADD_ITEM', payload: item });
  }, []);

  const removeItem = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: id });
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id, quantity } });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' });
  }, []);

  const isInCart = useCallback(
    (id: string) => state.items.some(i => i.id === id),
    [state.items]
  );

  return (
    <RfqCartContext.Provider
      value={{
        ...state,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        isInCart,
        itemCount: state.items.length,
      }}
    >
      {children}
    </RfqCartContext.Provider>
  );
}

// ── Hook ───────────────────────────────────────────────────

export function useRfqCart(): CartContextValue {
  const ctx = useContext(RfqCartContext);
  if (!ctx) {
    throw new Error('useRfqCart must be used inside <RfqCartProvider>');
  }
  return ctx;
}
