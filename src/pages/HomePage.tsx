import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Truck, ShieldCheck, HeadphonesIcon, RotateCcw, Star } from 'lucide-react';
import { useProducts, useCategories } from '@/lib/queries';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { ProductCard } from '@/components/ProductCard';
import { Toast } from '@/components/Toast';
import { PageLoader, ErrorState } from '@/components/States';
import { formatPrice } from '@/lib/utils';

const PERKS = [
  { icon: Truck, title: 'Free Shipping', text: 'On orders over $50' },
  { icon: RotateCcw, title: '30-Day Returns', text: 'No questions asked' },
  { icon: ShieldCheck, title: '2-Year Warranty', text: 'On every product' },
  { icon: HeadphonesIcon, title: '24/7 Support', text: 'Real humans, always' },
];

export function HomePage() {
  const { products, loading, error } = useProducts();
  const { categories, loading: catsLoading } = useCategories();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const featured = products.filter((p) => p.featured).slice(0, 4);
  const latest = products.slice(0, 8);

  async function handleAdd(productId: string) {
    if (!user) {
      setToast({ message: 'Please sign in to add items to your cart.', type: 'error' });
      setTimeout(() => navigate('/login'), 1200);
      return;
    }
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    await addToCart(product);
    setToast({ message: `${product.name} added to your cart.`, type: 'success' });
  }

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1600&q=80)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-900/90 to-navy-900/60" />
        <div className="container-page relative flex min-h-[520px] items-center py-20">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent-400/40 bg-accent-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-accent-200">
              <Star className="h-3.5 w-3.5 fill-accent-300 text-accent-300" /> New season, new gear
            </span>
            <h1 className="mt-6 font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Technology that elevates your <span className="text-accent-300">everyday</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-navy-100 sm:text-lg">
              Discover premium audio, wearables, and smart home essentials — curated for design, built to last, and delivered fast.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/products" className="btn-primary px-7 py-3 text-base">
                Shop Now <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/products" className="btn px-7 py-3 text-base border border-white/25 text-white hover:bg-white/10">
                Browse Deals
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Perks */}
      <section className="border-b border-navy-100 bg-white">
        <div className="container-page grid grid-cols-2 gap-6 py-8 lg:grid-cols-4">
          {PERKS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-50 text-accent-600">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-navy-900">{title}</p>
                <p className="text-xs text-navy-500">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container-page py-14">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl">Shop by Category</h2>
            <p className="mt-2 text-sm text-navy-500">Find exactly what you are looking for.</p>
          </div>
          <Link to="/products" className="hidden items-center gap-1 text-sm font-semibold text-accent-600 hover:text-accent-700 sm:flex">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {catsLoading
            ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="aspect-square animate-pulse rounded-2xl bg-navy-100" />)
            : categories.map((c) => (
                <Link
                  key={c.id}
                  to={`/products?category=${c.slug}`}
                  className="group relative aspect-square overflow-hidden rounded-2xl bg-navy-900"
                >
                  {c.image_url && (
                    <img
                      src={c.image_url}
                      alt={c.name}
                      loading="lazy"
                      className="h-full w-full object-cover opacity-70 transition-all duration-500 group-hover:scale-105 group-hover:opacity-90"
                    />
                  )}
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/90 to-transparent p-3 text-center text-sm font-semibold text-white">
                    {c.name}
                  </span>
                </Link>
              ))}
        </div>
      </section>

      {/* Featured */}
      <section className="bg-white py-14">
        <div className="container-page">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl">Featured Products</h2>
              <p className="mt-2 text-sm text-navy-500">Hand-picked favorites from our latest collection.</p>
            </div>
          </div>
          {loading ? (
            <PageLoader />
          ) : error ? (
            <ErrorState message={error} />
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} onAddToCart={() => handleAdd(p.id)} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Promo banner */}
      <section className="container-page py-6">
        <div className="relative overflow-hidden rounded-3xl bg-navy-900 px-8 py-14 text-center text-white">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-accent-600/30 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-accent-600/20 blur-3xl" />
          <div className="relative">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">Free shipping on your first order</h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-navy-200">
              Spend {formatPrice(5000)} or more and we will deliver your gear anywhere, on us.
            </p>
            <Link to="/products" className="btn-primary mt-6 px-7 py-3 text-base">
              Start Shopping <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Latest */}
      <section className="container-page py-14">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl">Latest Arrivals</h2>
            <p className="mt-2 text-sm text-navy-500">Fresh tech, just landed.</p>
          </div>
          <Link to="/products" className="hidden items-center gap-1 text-sm font-semibold text-accent-600 hover:text-accent-700 sm:flex">
            Shop all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {loading ? (
          <PageLoader />
        ) : error ? (
          <ErrorState message={error} />
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {latest.map((p) => (
              <ProductCard key={p.id} product={p} onAddToCart={() => handleAdd(p.id)} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
