import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { TicketEvent } from '../api/types';

export interface CartItem {
  eventId: number;
  title: string;
  date: string;
  venue: string;
  price: number;
  quantity: number;
  maxQuantity: number;
}

interface CartState {
  items: CartItem[];
  totalTickets: number;
  totalAmount: number;
  add: (event: TicketEvent, quantity: number) => void;
  setQuantity: (eventId: number, quantity: number) => void;
  remove: (eventId: number) => void;
  clear: () => void;
}

const CART_KEY = 'ares.cart';
export const MAX_PER_EVENT = 10;

const CartContext = createContext<CartState | null>(null);

const readCart = (): CartItem[] => {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) ?? '[]') as CartItem[];
  } catch {
    return [];
  }
};

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(readCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      /* almacenamiento no disponible: el carrito vive solo en memoria */
    }
  }, [items]);

  const value = useMemo<CartState>(() => {
    const clamp = (quantity: number, max: number) => Math.max(1, Math.min(quantity, max));
    return {
      items,
      totalTickets: items.reduce((acc, item) => acc + item.quantity, 0),
      totalAmount: items.reduce((acc, item) => acc + item.quantity * item.price, 0),
      add: (event, quantity) =>
        setItems((current) => {
          const max = Math.min(MAX_PER_EVENT, event.ticketsAvailable);
          const existing = current.find((item) => item.eventId === event.id);
          if (existing) {
            return current.map((item) =>
              item.eventId === event.id ? { ...item, quantity: clamp(item.quantity + quantity, max), maxQuantity: max } : item,
            );
          }
          return [
            ...current,
            {
              eventId: event.id,
              title: event.title,
              date: event.date,
              venue: `${event.venue}, ${event.city}`,
              price: event.price,
              quantity: clamp(quantity, max),
              maxQuantity: max,
            },
          ];
        }),
      setQuantity: (eventId, quantity) =>
        setItems((current) =>
          current.map((item) => (item.eventId === eventId ? { ...item, quantity: clamp(quantity, item.maxQuantity) } : item)),
        ),
      remove: (eventId) => setItems((current) => current.filter((item) => item.eventId !== eventId)),
      clear: () => setItems([]),
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}
