import { Link } from 'react-router-dom';
import { Star, Loader2 } from 'lucide-react';
import type { Product } from '@/types';
import { formatPrice } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
  adding?: boolean;
}

export function ProductCard({ product, onAddToCart, adding }: ProductCardProps) {
  return (
    <div className="card group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover">
      <Link to={`/products/${product.slug}`} className="relative block aspect-square overflow-hidden bg-navy-100">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-navy-400">No image</div>
        )}
        {product.featured && (
          <span className="absolute left-3 top-3 rounded-full bg-accent-600 px-2.5 py-1 text-xs font-semibold text-white">
            Featured
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex items-center gap-1 text-sm text-amber-500">
          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
          <span className="font-medium text-navy-700">{product.rating.toFixed(1)}</span>
        </div>
        <Link to={`/products/${product.slug}`} className="font-display text-base font-semibold text-navy-900 hover:text-accent-600">
          {product.name}
        </Link>
        {product.category && <p className="text-xs font-medium uppercase tracking-wide text-navy-400">{product.category.name}</p>}
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="font-display text-lg font-bold text-navy-900">{formatPrice(product.price_cents)}</span>
          {onAddToCart && (
            <button
              onClick={() => onAddToCart(product)}
              disabled={adding}
              className="btn-dark px-4 py-2 text-xs"
              aria-label={`Add ${product.name} to cart`}
            >
              {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Add to Cart'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
