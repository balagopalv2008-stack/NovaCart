import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, Loader2, X } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { formatPrice } from '@/lib/utils';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { items, summary, loading, updateQuantity, removeFromCart } = useCart();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-navy-950/50 backdrop-blur-sm transition-opacity duration-300 ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="Shopping cart"
      >
        <div className="flex items-center justify-between border-b border-navy-100 px-6 py-4">
          <h2 className="font-display text-lg font-bold text-navy-900">Your Cart ({summary.itemCount})</h2>
          <button onClick={onClose} className="rounded-lg p-2 text-navy-500 hover:bg-navy-50" aria-label="Close cart">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {loading ? (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-accent-600" />
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <ShoppingBag className="h-12 w-12 text-navy-200" />
              <div>
                <p className="font-display font-semibold text-navy-900">Your cart is empty</p>
                <p className="mt-1 text-sm text-navy-500">Browse our products and find something you love.</p>
              </div>
              <Link to="/products" onClick={onClose} className="btn-primary">
                Shop Now
              </Link>
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex gap-3">
                  {product.image_url && (
                    <img src={product.image_url} alt={product.name} className="h-20 w-20 shrink-0 rounded-xl object-cover" />
                  )}
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link
                      to={`/products/${product.slug}`}
                      onClick={onClose}
                      className="truncate text-sm font-semibold text-navy-900 hover:text-accent-600"
                    >
                      {product.name}
                    </Link>
                    <span className="text-sm text-navy-500">{formatPrice(product.price_cents)}</span>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center gap-1 rounded-lg border border-navy-200">
                        <button
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          className="rounded-l-lg p-1.5 text-navy-600 hover:bg-navy-50"
                          aria-label={`Decrease quantity of ${product.name}`}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-medium">{quantity}</span>
                        <button
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          className="rounded-r-lg p-1.5 text-navy-600 hover:bg-navy-50"
                          aria-label={`Increase quantity of ${product.name}`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(product.id)}
                        className="rounded-lg p-1.5 text-navy-400 hover:bg-red-50 hover:text-red-600"
                        aria-label={`Remove ${product.name} from cart`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-navy-100 px-6 py-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-navy-500">Subtotal</span>
              <span className="font-display font-bold text-navy-900">{formatPrice(summary.subtotalCents)}</span>
            </div>
            {summary.shippingCents > 0 ? (
              <p className="mt-1 text-xs text-navy-400">
                Add {formatPrice(5000 - summary.subtotalCents)} more for free shipping.
              </p>
            ) : (
              <p className="mt-1 text-xs font-medium text-emerald-600">You qualify for free shipping.</p>
            )}
            <div className="mt-4 flex flex-col gap-2">
              <Link to="/checkout" onClick={onClose} className="btn-primary w-full">
                Checkout
              </Link>
              <Link to="/cart" onClick={onClose} className="btn-secondary w-full">
                View Full Cart
              </Link>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
