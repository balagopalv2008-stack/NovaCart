import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Star, Minus, Plus, ShoppingCart, ChevronLeft, Truck, ShieldCheck, RotateCcw } from 'lucide-react';
import { useProductBySlug, useProducts } from '@/lib/queries';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { ProductCard } from '@/components/ProductCard';
import { PageLoader, ErrorState } from '@/components/States';
import { Toast } from '@/components/Toast';
import { formatPrice } from '@/lib/utils';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { product, loading, error } = useProductBySlug(slug ?? '');
  const { products } = useProducts();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  if (loading) return <PageLoader />;
  if (error || !product) return <div className="container-page py-10"><ErrorState message={error ?? 'Product not found.'} /></div>;

  const related = products.filter((p) => p.category_id === product.category_id && p.id !== product.id).slice(0, 4);

  async function handleAdd() {
    if (!product) return;
    if (!user) {
      setToast({ message: 'Please sign in to add items to your cart.', type: 'error' });
      setTimeout(() => navigate('/login'), 1200);
      return;
    }
    setAdding(true);
    await addToCart(product, quantity);
    setAdding(false);
    setToast({ message: `${quantity} x ${product.name} added to your cart.`, type: 'success' });
  }

  return (
    <div className="container-page py-8">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <Link to="/products" className="inline-flex items-center gap-1 text-sm font-medium text-navy-500 hover:text-accent-600">
        <ChevronLeft className="h-4 w-4" /> Back to products
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="overflow-hidden rounded-3xl bg-white shadow-card">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} className="aspect-square w-full object-cover" />
          ) : (
            <div className="flex aspect-square items-center justify-center text-navy-400">No image available</div>
          )}
        </div>

        <div className="flex flex-col">
          {product.category && (
            <Link
              to={`/products?category=${product.category.slug}`}
              className="text-xs font-semibold uppercase tracking-wider text-accent-600 hover:text-accent-700"
            >
              {product.category.name}
            </Link>
          )}
          <h1 className="mt-2 font-display text-3xl font-bold text-navy-900 sm:text-4xl">{product.name}</h1>
          <div className="mt-3 flex items-center gap-2">
            <div className="flex items-center gap-1 text-amber-500">
              <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-navy-900">{product.rating.toFixed(1)}</span>
            </div>
            <span className="text-sm text-navy-400">({product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'})</span>
          </div>
          <p className="mt-4 font-display text-3xl font-bold text-navy-900">{formatPrice(product.price_cents)}</p>
          <p className="mt-4 leading-relaxed text-navy-600">{product.description}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-xl border border-navy-200">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 text-navy-600 hover:bg-navy-50 disabled:opacity-40"
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-12 text-center font-semibold">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                className="p-3 text-navy-600 hover:bg-navy-50 disabled:opacity-40"
                disabled={quantity >= product.stock}
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <button onClick={handleAdd} disabled={adding || product.stock === 0} className="btn-primary flex-1 py-3 sm:flex-none sm:px-10">
              <ShoppingCart className="h-4 w-4" />
              {product.stock === 0 ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Cart'}
            </button>
          </div>

          <div className="mt-8 grid gap-4 border-t border-navy-100 pt-6 sm:grid-cols-3">
            {[
              { icon: Truck, label: 'Free shipping over $50' },
              { icon: RotateCcw, label: '30-day free returns' },
              { icon: ShieldCheck, label: '2-year warranty' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-xs font-medium text-navy-600">
                <Icon className="h-4 w-4 text-accent-600" /> {label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-2xl font-bold text-navy-900">You May Also Like</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
