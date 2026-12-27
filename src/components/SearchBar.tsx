import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X, Loader2 } from 'lucide-react';
import { useProductSearch } from '@/lib/queries';
import { formatPrice } from '@/lib/utils';

interface SearchBarProps {
  onNavigate?: () => void;
  autoFocus?: boolean;
}

export function SearchBar({ onNavigate, autoFocus }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const { results, loading } = useProductSearch(query);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  function goToProduct(slug: string) {
    setQuery('');
    setOpen(false);
    onNavigate?.();
    navigate(`/products/${slug}`);
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
        <input
          type="text"
          value={query}
          autoFocus={autoFocus}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false);
          }}
          placeholder="Search products..."
          className="input pl-9 pr-9"
          aria-label="Search products"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-navy-400 hover:text-navy-600"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      {open && query.trim().length > 0 && (
        <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-navy-100 bg-white shadow-card-hover">
          {loading ? (
            <div className="flex items-center justify-center gap-2 px-4 py-6 text-sm text-navy-500">
              <Loader2 className="h-4 w-4 animate-spin" /> Searching...
            </div>
          ) : results.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-navy-500">No products match "{query}"</p>
          ) : (
            <ul className="divide-y divide-navy-50">
              {results.map((p) => (
                <li key={p.id}>
                  <button
                    onClick={() => goToProduct(p.slug)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-navy-50"
                  >
                    {p.image_url && (
                      <img src={p.image_url} alt="" className="h-10 w-10 rounded-lg object-cover" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-navy-900">{p.name}</span>
                      {p.category && <span className="block text-xs text-navy-400">{p.category.name}</span>}
                    </span>
                    <span className="text-sm font-semibold text-navy-900">{formatPrice(p.price_cents)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <Link
            to={`/products?search=${encodeURIComponent(query.trim())}`}
            onClick={() => {
              setOpen(false);
              onNavigate?.();
            }}
            className="block border-t border-navy-50 px-4 py-2.5 text-center text-sm font-medium text-accent-600 hover:bg-accent-50"
          >
            View all results
          </Link>
        </div>
      )}
    </div>
  );
}
