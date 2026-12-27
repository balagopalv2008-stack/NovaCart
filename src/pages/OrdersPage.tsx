import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Package, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { PageLoader, EmptyState } from '@/components/States';
import { formatPrice } from '@/lib/utils';

interface OrderRow {
  id: string;
  status: string;
  total_cents: number;
  created_at: string;
  order_items: { id: string; product_name: string; unit_price_cents: number; quantity: number }[];
}

export function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchParams] = useSearchParams();
  const justPaid = searchParams.get('status') === 'success';

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    let active = true;
    supabase
      .from('orders')
      .select('id, status, total_cents, created_at, order_items(id, product_name, unit_price_cents, quantity)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setError('We could not load your orders.');
        else setOrders(data ?? []);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  if (authLoading || (user && loading)) return <PageLoader />;

  if (!user) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Sign in to view your orders"
          subtitle="Your order history is tied to your account."
          action={<Link to="/login" className="btn-primary mt-2">Sign In</Link>}
        />
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      {justPaid && (
        <div className="mb-8 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
          <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
          <div>
            <h2 className="font-display font-bold text-emerald-900">Payment successful</h2>
            <p className="mt-1 text-sm text-emerald-700">
              Thank you for your purchase. A confirmation has been sent to your email.
            </p>
          </div>
        </div>
      )}

      <h1 className="font-display text-3xl font-bold text-navy-900">My Orders</h1>

      {error ? (
        <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      ) : orders.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No orders yet"
            subtitle="When you complete a purchase, your order history will appear here."
            action={<Link to="/products" className="btn-primary mt-2">Start Shopping</Link>}
          />
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-5">
          {orders.map((order) => (
            <div key={order.id} className="card overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy-100 bg-navy-50/60 px-6 py-4">
                <div className="flex items-center gap-3">
                  <Package className="h-5 w-5 text-accent-600" />
                  <div>
                    <p className="text-sm font-semibold text-navy-900">
                      Order placed {new Date(order.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </p>
                    <p className="text-xs text-navy-400">#{order.id.slice(0, 8).toUpperCase()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      order.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {order.status}
                  </span>
                  <span className="font-display font-bold text-navy-900">{formatPrice(order.total_cents)}</span>
                </div>
              </div>
              <ul className="divide-y divide-navy-50 px-6">
                {order.order_items.map((item) => (
                  <li key={item.id} className="flex items-center justify-between py-3 text-sm">
                    <span className="text-navy-700">
                      {item.product_name} <span className="text-navy-400">x {item.quantity}</span>
                    </span>
                    <span className="font-medium text-navy-900">{formatPrice(item.unit_price_cents * item.quantity)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
