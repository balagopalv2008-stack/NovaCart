import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, Loader2, ArrowRight } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { PageLoader, EmptyState } from '@/components/States';
import { formatPrice } from '@/lib/utils';

export function CartPage() {
  const { items, summary, loading, error, updateQuantity, removeFromCart } = useCart();

  if (loading) return <PageLoader />;

  if (items.length === 0) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title={error ?? 'Your cart is empty'}
          subtitle={error ? error : 'Once you add products to your cart, they will show up here.'}
          action={!error ? <Link to="/products" className="btn-primary mt-2">Browse Products</Link> : undefined}
        />
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-3xl font-bold text-navy-900">Shopping Cart</h1>
      <p className="mt-1 text-sm text-navy-500">{summary.itemCount} item{summary.itemCount === 1 ? '' : 's'} in your cart</p>

      {error && <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="card divide-y divide-navy-100">
          {items.map(({ product, quantity }) => (
            <div key={product.id} className="flex gap-4 p-5 sm:gap-6">
              <Link to={`/products/${product.slug}`} className="shrink-0">
                {product.image_url && (
                  <img src={product.image_url} alt={product.name} className="h-24 w-24 rounded-xl object-cover sm:h-28 sm:w-28" />
                )}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <Link to={`/products/${product.slug}`} className="font-display font-semibold text-navy-900 hover:text-accent-600">
                      {product.name}
                    </Link>
                    {product.category && <p className="mt-0.5 text-xs uppercase tracking-wide text-navy-400">{product.category.name}</p>}
                  </div>
                  <span className="font-display font-bold text-navy-900">{formatPrice(product.price_cents * quantity)}</span>
                </div>
                <div className="mt-auto flex items-center justify-between pt-3">
                  <div className="flex items-center rounded-lg border border-navy-200">
                    <button
                      onClick={() => updateQuantity(product.id, quantity - 1)}
                      className="rounded-l-lg p-2 text-navy-600 hover:bg-navy-50"
                      aria-label={`Decrease quantity of ${product.name}`}
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                    <button
                      onClick={() => updateQuantity(product.id, quantity + 1)}
                      className="rounded-r-lg p-2 text-navy-600 hover:bg-navy-50"
                      aria-label={`Increase quantity of ${product.name}`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    onClick={() => removeFromCart(product.id)}
                    className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-navy-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="h-fit lg:sticky lg:top-24">
          <div className="card p-6">
            <h2 className="font-display text-lg font-bold text-navy-900">Order Summary</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-navy-500">Subtotal</dt>
                <dd className="font-medium text-navy-900">{formatPrice(summary.subtotalCents)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-navy-500">Shipping</dt>
                <dd className="font-medium text-navy-900">
                  {summary.shippingCents === 0 ? <span className="text-emerald-600">Free</span> : formatPrice(summary.shippingCents)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-navy-500">Estimated tax</dt>
                <dd className="font-medium text-navy-900">{formatPrice(summary.taxCents)}</dd>
              </div>
              <div className="flex justify-between border-t border-navy-100 pt-3">
                <dt className="font-display font-bold text-navy-900">Total</dt>
                <dd className="font-display text-lg font-bold text-navy-900">{formatPrice(summary.totalCents)}</dd>
              </div>
            </dl>
            <Link to="/checkout" className="btn-primary mt-6 w-full py-3">
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/products" className="btn-secondary mt-3 w-full">
              Continue Shopping
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
