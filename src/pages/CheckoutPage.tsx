import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, Loader2, Lock, ShoppingBag } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { PageLoader, EmptyState } from '@/components/States';
import { formatPrice } from '@/lib/utils';

export function CheckoutPage() {
  const { items, summary, loading, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading) return <PageLoader />;

  if (!user) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Sign in to check out"
          subtitle="You need an account to complete your purchase. Your cart is saved and will be waiting for you."
          action={<Link to="/login" className="btn-primary mt-2">Sign In</Link>}
        />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Your cart is empty"
          subtitle="Add some products before checking out."
          action={<Link to="/products" className="btn-primary mt-2">Browse Products</Link>}
        />
      </div>
    );
  }

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    setPlacing(true);
    setError(null);
    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/stripe-checkout`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: items.map(({ product, quantity }) => ({
            name: product.name,
            image: product.image_url,
            price_cents: product.price_cents,
            quantity,
          })),
          email: user?.email,
          successUrl: `${window.location.origin}/orders?status=success`,
          cancelUrl: `${window.location.origin}/cart?status=cancelled`,
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.url) {
        throw new Error(payload?.error ?? `Checkout failed (${response.status})`);
      }
      await clearCart();
      window.location.href = payload.url;
    } catch (err) {
      setError(
        err instanceof Error
          ? `We could not start the checkout: ${err.message}. Please try again in a moment.`
          : 'We could not start the checkout. Please try again in a moment.'
      );
      setPlacing(false);
    }
  }

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-3xl font-bold text-navy-900">Checkout</h1>
      <p className="mt-1 text-sm text-navy-500">Review your order and complete your purchase.</p>

      <form onSubmit={handlePay} className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="flex flex-col gap-6">
          <section className="card p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
              <Lock className="h-5 w-5 text-accent-600" /> Secure Stripe Checkout
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-navy-500">
              Clicking "Pay with Stripe" opens a secure, Stripe-hosted payment page. Your card details are handled entirely by
              Stripe and never touch our servers. This store runs in Stripe test mode — use a test card such as
              <span className="font-medium text-navy-700"> 4242 4242 4242 4242</span> with any future expiry and CVC.
            </p>
            {error && <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          </section>

          <section className="card p-6">
            <h2 className="font-display text-lg font-bold text-navy-900">Your Items ({summary.itemCount})</h2>
            <ul className="mt-4 divide-y divide-navy-100">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex items-center gap-4 py-3">
                  {product.image_url && (
                    <img src={product.image_url} alt="" className="h-14 w-14 rounded-lg object-cover" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-navy-900">{product.name}</p>
                    <p className="text-xs text-navy-400">Qty: {quantity}</p>
                  </div>
                  <span className="text-sm font-semibold text-navy-900">{formatPrice(product.price_cents * quantity)}</span>
                </li>
              ))}
            </ul>
          </section>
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
                <dt className="text-navy-500">Tax</dt>
                <dd className="font-medium text-navy-900">{formatPrice(summary.taxCents)}</dd>
              </div>
              <div className="flex justify-between border-t border-navy-100 pt-3">
                <dt className="font-display font-bold text-navy-900">Total</dt>
                <dd className="font-display text-lg font-bold text-navy-900">{formatPrice(summary.totalCents)}</dd>
              </div>
            </dl>
            <button type="submit" disabled={placing} className="btn-primary mt-6 w-full py-3">
              {placing ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
              {placing ? 'Redirecting to Stripe...' : `Pay with Stripe`}
            </button>
            <Link to="/cart" className="btn-secondary mt-3 w-full">
              <ShoppingBag className="h-4 w-4" /> Back to Cart
            </Link>
            <p className="mt-4 text-center text-xs text-navy-400">
              Signed in as {user.email}. Payments are processed securely by Stripe.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
