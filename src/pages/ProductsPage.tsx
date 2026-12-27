import { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { useProducts, useCategories } from '@/lib/queries';
import { ProductCard } from '@/components/ProductCard';
import { PageLoader, ErrorState, EmptyState } from '@/components/States';

type SortKey = 'name' | 'price-asc' | 'price-desc' | 'rating';

export function ProductsPage() {
  const { products, loading, error } = useProducts();
  const { categories } = useCategories();
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get('search') ?? '';
  const categorySlug = searchParams.get('category') ?? '';
  const sort = (searchParams.get('sort') as SortKey) ?? 'name';
  const maxPrice = Number(searchParams.get('maxPrice') ?? 600);

  const [draftSearch, setDraftSearch] = useState(search);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => setDraftSearch(search), [search]);

  function updateParam(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams);
    if (value === null || value === '') next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  }

  const filtered = useMemo(() => {
    let list = [...products];
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    }
    if (categorySlug) {
      list = list.filter((p) => p.category?.slug === categorySlug);
    }
    list = list.filter((p) => p.price_cents <= maxPrice * 100);
    switch (sort) {
      case 'price-asc': list.sort((a, b) => a.price_cents - b.price_cents); break;
      case 'price-desc': list.sort((a, b) => b.price_cents - a.price_cents); break;
      case 'rating': list.sort((a, b) => b.rating - a.rating); break;
      default: list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [products, search, categorySlug, sort, maxPrice]);

  const hasFilters = Boolean(search || categorySlug || sort !== 'name' || maxPrice !== 600);

  const filterPanel = (
    <div className="flex flex-col gap-6">
      <div>
        <label htmlFor="filter-search" className="text-sm font-semibold text-navy-900">Search</label>
        <input
          id="filter-search"
          type="text"
          value={draftSearch}
          onChange={(e) => setDraftSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && updateParam('search', draftSearch)}
          placeholder="Search products..."
          className="input mt-2"
        />
      </div>
      <div>
        <p className="text-sm font-semibold text-navy-900">Category</p>
        <div className="mt-2 flex flex-col gap-1">
          <button
            onClick={() => updateParam('category', null)}
            className={`rounded-lg px-3 py-1.5 text-left text-sm ${!categorySlug ? 'bg-accent-50 font-semibold text-accent-700' : 'text-navy-600 hover:bg-navy-50'}`}
          >
            All Categories
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => updateParam('category', c.slug)}
              className={`rounded-lg px-3 py-1.5 text-left text-sm ${categorySlug === c.slug ? 'bg-accent-50 font-semibold text-accent-700' : 'text-navy-600 hover:bg-navy-50'}`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label htmlFor="filter-price" className="text-sm font-semibold text-navy-900">
          Max price: <span className="text-accent-600">${maxPrice}</span>
        </label>
        <input
          id="filter-price"
          type="range"
          min={50}
          max={600}
          step={10}
          value={maxPrice}
          onChange={(e) => updateParam('maxPrice', e.target.value === '600' ? null : e.target.value)}
          className="mt-3 w-full accent-accent-600"
        />
      </div>
      <div>
        <label htmlFor="filter-sort" className="text-sm font-semibold text-navy-900">Sort by</label>
        <select
          id="filter-sort"
          value={sort}
          onChange={(e) => updateParam('sort', e.target.value === 'name' ? null : e.target.value)}
          className="input mt-2"
        >
          <option value="name">Name (A-Z)</option>
          <option value="price-asc">Price (Low to High)</option>
          <option value="price-desc">Price (High to Low)</option>
          <option value="rating">Rating</option>
        </select>
      </div>
      {hasFilters && (
        <button onClick={() => setSearchParams({}, { replace: true })} className="btn-secondary w-full">
          Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="container-page py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-navy-900">
            {categorySlug ? categories.find((c) => c.slug === categorySlug)?.name ?? 'Shop' : 'All Products'}
          </h1>
          <p className="mt-1 text-sm text-navy-500">
            {loading ? 'Loading products...' : `${filtered.length} product${filtered.length === 1 ? '' : 's'}${search ? ` matching "${search}"` : ''}`}
          </p>
        </div>
        <button onClick={() => setShowFilters(true)} className="btn-secondary lg:hidden">
          <SlidersHorizontal className="h-4 w-4" /> Filters
        </button>
      </div>

      <div className="mt-8 flex gap-8">
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-24 card p-6">{filterPanel}</div>
        </aside>

        <div className="min-w-0 flex-1">
          {loading ? (
            <PageLoader />
          ) : error ? (
            <ErrorState message={error} />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No products found"
              subtitle={hasFilters ? 'Try adjusting your filters or search to find what you are looking for.' : 'Check back soon — new products are on the way.'}
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {showFilters && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy-950/50 backdrop-blur-sm" onClick={() => setShowFilters(false)} />
          <div className="absolute inset-y-0 left-0 w-full max-w-xs overflow-y-auto bg-white p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-navy-900">Filters</h2>
              <button onClick={() => setShowFilters(false)} className="rounded-lg p-2 hover:bg-navy-50" aria-label="Close filters">
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterPanel}
            <button onClick={() => setShowFilters(false)} className="btn-primary mt-6 w-full">
              Show {filtered.length} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
