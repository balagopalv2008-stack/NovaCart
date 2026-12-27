import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Category, Product } from '@/types';

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    supabase
      .from('products')
      .select('*, category:categories(*)')
      .order('name')
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setError('We could not load products. Please try again later.');
        else {
          setProducts(data ?? []);
          setError(null);
        }
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { products, loading, error };
}

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    supabase
      .from('categories')
      .select('*')
      .order('name')
      .then(({ data }) => {
        if (!active) return;
        setCategories(data ?? []);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { categories, loading };
}

export function useProductBySlug(slug: string) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    supabase
      .from('products')
      .select('*, category:categories(*)')
      .eq('slug', slug)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setError('Something went wrong loading this product.');
        else if (!data) setError('This product could not be found.');
        else {
          setProduct(data);
          setError(null);
        }
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  return { product, loading, error };
}

export function useProductSearch(query: string) {
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  const search = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('products')
      .select('*, category:categories(*)')
      .ilike('name', `%${q.trim()}%`)
      .limit(6);
    setResults(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => search(query), 250);
    return () => clearTimeout(t);
  }, [query, search]);

  return { results, loading };
}
