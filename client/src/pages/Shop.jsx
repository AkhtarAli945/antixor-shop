import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import api from '../lib/api';
import ProductCard from '../components/ProductCard.jsx';

const CATS = [['all', 'All'], ['women', 'Women'], ['men', 'Men'], ['kids', 'Kids'], ['accessories', 'Accessories'], ['footwear', 'Footwear']];
const SORTS = [['', 'Featured'], ['newest', 'Newest'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['rating', 'Top rated']];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState({ products: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);
  const [price, setPrice] = useState({ min: params.get('minPrice') || '', max: params.get('maxPrice') || '' });

  const category = params.get('category') || 'all';
  const q = params.get('q') || '';
  const sort = params.get('sort') || '';
  const page = Number(params.get('page') || 1);

  const set = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries({ page: '', ...patch }).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next);
  };

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get('/products', { params: { category, q, sort, page, minPrice: params.get('minPrice') || undefined, maxPrice: params.get('maxPrice') || undefined, limit: 12 } })
      .then((r) => setData(r.data))
      .catch(() => setError('Could not load products. Is the backend running and seeded?'))
      .finally(() => setLoading(false));
  }, [params]); // eslint-disable-line react-hooks/exhaustive-deps

  const Filters = (
    <div className="space-y-6">
      <div>
        <h2 className="mb-2 text-sm font-semibold">Category</h2>
        <div className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
          {CATS.map(([k, l]) => (
            <button key={k} onClick={() => set({ category: k === 'all' ? '' : k })} aria-pressed={category === k} className={`rounded-full px-4 py-2 text-left text-sm lg:rounded-lg ${category === k ? 'bg-navy text-white' : 'bg-white ring-1 ring-navy/10 hover:ring-navy'}`}>{l}</button>
          ))}
        </div>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); set({ minPrice: price.min, maxPrice: price.max }); }}>
        <h2 className="mb-2 text-sm font-semibold">Price</h2>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="pmin">Minimum price</label>
          <input id="pmin" type="number" min="0" placeholder="Min" value={price.min} onChange={(e) => setPrice({ ...price, min: e.target.value })} className="input" />
          <label className="sr-only" htmlFor="pmax">Maximum price</label>
          <input id="pmax" type="number" min="0" placeholder="Max" value={price.max} onChange={(e) => setPrice({ ...price, max: e.target.value })} className="input" />
        </div>
        <button className="btn-navy mt-3 w-full">Apply</button>
      </form>
    </div>
  );

  return (
    <div className="wrap py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold sm:text-3xl">{q ? `Results for "${q}"` : category === 'all' ? 'Shop all' : CATS.find((c) => c[0] === category)?.[1]}</h1>
          <p className="text-sm text-navy/60">{loading ? 'Loading...' : `${data.total} products`}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShow(!show)} className="btn-line lg:hidden" aria-expanded={show}><SlidersHorizontal className="h-4 w-4" /> Filters</button>
          <label className="sr-only" htmlFor="sort">Sort by</label>
          <select id="sort" value={sort} onChange={(e) => set({ sort: e.target.value })} className="input !w-auto">
            {SORTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </div>
      </div>
      <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <aside className={`${show ? 'block' : 'hidden'} lg:block`}>{Filters}</aside>
        <div>
          {error && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
          {!error && !loading && data.products.length === 0 && (
            <div className="card p-10 text-center"><p className="font-medium">No products match your filters.</p><button onClick={() => setParams({})} className="btn-gold mt-4">Clear filters</button></div>
          )}
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
            {loading ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="card aspect-[3/4] animate-pulse bg-navy/5" />) : data.products.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
          {data.pages > 1 && (
            <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Pagination">
              <button disabled={page <= 1} onClick={() => set({ page: String(page - 1) })} className="btn-line" aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></button>
              <span className="text-sm">Page {page} of {data.pages}</span>
              <button disabled={page >= data.pages} onClick={() => set({ page: String(page + 1) })} className="btn-line" aria-label="Next page"><ChevronRight className="h-4 w-4" /></button>
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
