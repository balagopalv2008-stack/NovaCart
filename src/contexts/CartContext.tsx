import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import { summarize } from '@/lib/utils';
import type { CartItem, CartSummary, Product } from '@/types';
import { useAuth } from './AuthContext';

interface CartContextValue {
  items: CartItem[];
  summary: CartSummary;
  loading: boolean;
  error: string | null;
  addToCart: (product: Product, quantity?: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCart = useCallback(async (userId: string) => {
    setLoading(true);
    const { data: cart } = await supabase.from('carts').select('id').eq('user_id', userId).maybeSingle();
    if (!cart) {
      setItems([]);
      setLoading(false);
      return;
    }
    const { data, error: itemsError } = await supabase
      .from('cart_items')
      .select('quantity, product:products(*, category:categories(*))')
      .eq('cart_id', cart.id);
    if (itemsError) {
      setError('We could not load your cart. Please refresh the page.');
      setLoading(false);
      return;
    }
    setError(null);
    setItems(
      (data ?? [])
        .filter((row) => row.product != null)
        .map((row) => ({ product: row.product as unknown as Product, quantity: row.quantity }))
    );
    setLoading(false);
  }, []);

  useEffect(() => {
    if (user) {
      loadCart(user.id);
    } else {
      setItems([]);
      setLoading(false);
      setError(null);
    }
  }, [user, loadCart]);

  const getCartId = useCallback(
    async (userId: string): Promise<string | null> => {
      const { data: existing } = await supabase.from('carts').select('id').eq('user_id', userId).maybeSingle();
      if (existing) return existing.id;
      const { data: created, error } = await supabase.from('carts').insert({}).select('id').single();
      if (error) {
        setError('We could not update your cart. Please try again.');
        return null;
      }
      return created.id;
    },
    []
  );

  const refreshItems = useCallback(
    async (userId: string) => {
      await loadCart(userId);
    },
    [loadCart]
  );

  const addToCart = useCallback(
    async (product: Product, quantity = 1) => {
      if (!user) return;
      setError(null);
      const cartId = await getCartId(user.id);
      if (!cartId) return;
      const { data: existing } = await supabase
        .from('cart_items')
        .select('id, quantity')
        .eq('cart_id', cartId)
        .eq('product_id', product.id)
        .maybeSingle();
      if (existing) {
        const { error: updErr } = await supabase
          .from('cart_items')
          .update({ quantity: existing.quantity + quantity })
          .eq('id', existing.id);
        if (updErr) setError('We could not update your cart. Please try again.');
      } else {
        const { error: insErr } = await supabase
          .from('cart_items')
          .insert({ cart_id: cartId, product_id: product.id, quantity });
        if (insErr) setError('We could not update your cart. Please try again.');
      }
      await refreshItems(user.id);
    },
    [user, getCartId, refreshItems]
  );

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (!user) return;
      setError(null);
      const { data: cart } = await supabase.from('carts').select('id').eq('user_id', user.id).maybeSingle();
      if (!cart) return;
      if (quantity <= 0) {
        const { error: delErr } = await supabase.from('cart_items').delete().eq('cart_id', cart.id).eq('product_id', productId);
        if (delErr) setError('We could not update your cart. Please try again.');
      } else {
        const { error: updErr } = await supabase
          .from('cart_items')
          .update({ quantity })
          .eq('cart_id', cart.id)
          .eq('product_id', productId);
        if (updErr) setError('We could not update your cart. Please try again.');
      }
      await refreshItems(user.id);
    },
    [user, refreshItems]
  );

  const removeFromCart = useCallback(
    async (productId: string) => {
      await updateQuantity(productId, 0);
    },
    [updateQuantity]
  );

  const clearCart = useCallback(async () => {
    if (!user) return;
    const { data: cart } = await supabase.from('carts').select('id').eq('user_id', user.id).maybeSingle();
    if (!cart) return;
    await supabase.from('cart_items').delete().eq('cart_id', cart.id);
    setItems([]);
  }, [user]);

  const summary = useMemo(() => summarize(items), [items]);

  const value = useMemo<CartContextValue>(
    () => ({ items, summary, loading, error, addToCart, updateQuantity, removeFromCart, clearCart }),
    [items, summary, loading, error, addToCart, updateQuantity, removeFromCart, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
