import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heart, Minus, Plus, RotateCcw, ShoppingCart, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg, money } from '../lib/api';
import ProductImage from '../components/ProductImage.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Stars from '../components/Stars.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';

export default function ProductDetail() {
  const { id } = useParams();
  const { add } = useCart();
  const { user } = useAuth();
  const wish = useWishlist();
  const [p, setP] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [state, setState] = useState('loading');
  const [form, setForm] = useState({ rating: 5, comment: '' });

  const load = () => {
    api.get(`/products/${id}`).then((r) => { setP(r.data); setSize(r.data.sizes?.[0] || ''); setState('ok'); }).catch(() => setState('missing'));
    api.get(`/products/${id}/related`).then((r) => setRelated(r.data)).catch(() => {});
    api.get(`/reviews/product/${id}`).then((r) => setReviews(r.data)).catch(() => {});
  };
  useEffect(() => { setState('loading'); setQty(1); load(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reviews', { productId: id, ...form });
      toast.success('Thanks for your review');
      setForm({ rating: 5, comment: '' });
      load();
    } catch (err) { toast.error(errMsg(err)); }
  };

  if (state === 'loading') return <div className="wrap py-20 text-center text-sm text-navy/60">Loading...</div>;
  if (state === 'missing') return <div className="wrap py-20 text-center"><p className="font-medium">Product not found.</p><Link to="/shop" className="btn-gold mt-4">Back to shop</Link></div>;

  const liked = wish.has(p._id);
  return (
    <div className="wrap py-8">
      <nav className="mb-5 text-sm text-navy/60" aria-label="Breadcrumb"><Link to="/" className="hover:text-navy">Home</Link> / <Link to={`/shop?category=${p.category}`} className="capitalize hover:text-navy">{p.category}</Link> / {p.name}</nav>
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="relative overflow-hidden rounded-2xl">
          <ProductImage product={p} className="aspect-square w-full lg:aspect-[4/5]" />
          {p.badge && <span className="absolute left-3 top-3 rounded-md bg-gold px-2.5 py-1 text-xs font-semibold">{p.badge}</span>}
        </div>
        <div>
          <h1 className="text-2xl font-semibold sm:text-3xl">{p.name}</h1>
          <div className="mt-2"><Stars value={p.rating} count={p.numReviews} size="h-4 w-4" /></div>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-bold">{money(p.price)}</span>
            {p.oldPrice > 0 && <span className="text-lg text-navy/50 line-through">{money(p.oldPrice)}</span>}
          </div>
          <p className="mt-4 max-w-prose text-sm leading-relaxed text-navy/80">{p.description}</p>

          {p.sizes.length > 0 && (
            <fieldset className="mt-6">
              <legend className="mb-2 text-sm font-semibold">Size</legend>
              <div className="flex flex-wrap gap-2">
                {p.sizes.map((s) => (
                  <button key={s} type="button" onClick={() => setSize(s)} aria-pressed={size === s} className={`min-h-[44px] min-w-[44px] rounded-lg px-3 text-sm font-medium ${size === s ? 'bg-navy text-white' : 'bg-white ring-1 ring-navy/20 hover:ring-navy'}`}>{s}</button>
                ))}
              </div>
            </fieldset>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full bg-white ring-1 ring-navy/20">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="grid h-11 w-11 place-items-center" aria-label="Decrease quantity"><Minus className="h-4 w-4" /></button>
              <span className="w-8 text-center text-sm font-semibold" aria-live="polite">{qty}</span>
              <button onClick={() => setQty(Math.min(10, qty + 1))} className="grid h-11 w-11 place-items-center" aria-label="Increase quantity"><Plus className="h-4 w-4" /></button>
            </div>
            <button disabled={p.stock < 1} onClick={() => add(p, qty, size)} className="btn-gold flex-1 sm:flex-none sm:px-10"><ShoppingCart className="h-4 w-4" /> {p.stock < 1 ? 'Out of stock' : 'Add to cart'}</button>
            <button onClick={() => wish.toggle(p._id)} aria-pressed={liked} aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'} className="grid h-11 w-11 place-items-center rounded-full bg-white ring-1 ring-navy/20 hover:ring-navy"><Heart className={`h-5 w-5 ${liked ? 'fill-red-500 text-red-500' : ''}`} /></button>
          </div>
          <ul className="mt-6 space-y-2 text-sm text-navy/70">
            <li className="flex items-center gap-2"><Truck className="h-4 w-4 text-gold-600" /> Free shipping on orders over $50</li>
            <li className="flex items-center gap-2"><RotateCcw className="h-4 w-4 text-gold-600" /> Easy returns within 30 days</li>
          </ul>
        </div>
      </div>

      <section className="mt-12 grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div>
          <h2 className="mb-4 text-xl font-semibold">Reviews ({reviews.length})</h2>
          {reviews.length === 0 && <p className="text-sm text-navy/60">No reviews yet. Be the first to share your thoughts.</p>}
          <ul className="space-y-3">
            {reviews.map((r) => (
              <li key={r._id} className="card p-4">
                <div className="flex items-center justify-between"><b className="text-sm">{r.name}</b><Stars value={r.rating} /></div>
                <p className="mt-2 text-sm text-navy/80">{r.comment}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="card h-fit p-5">
          <h3 className="mb-3 font-semibold">Write a review</h3>
          {user ? (
            <form onSubmit={submitReview} className="space-y-3">
              <label className="block text-sm">Rating
                <select value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} className="input mt-1">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 && 's'}</option>)}</select>
              </label>
              <label className="block text-sm">Your review
                <textarea required maxLength={600} rows={4} value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} className="input mt-1" />
              </label>
              <button className="btn-navy w-full">Submit review</button>
            </form>
          ) : <p className="text-sm text-navy/70"><Link to="/login" state={{ from: `/product/${id}` }} className="font-semibold underline">Sign in</Link> to write a review.</p>}
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-semibold">You may also like</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{related.map((r) => <ProductCard key={r._id} product={r} />)}</div>
        </section>
      )}
    </div>
  );
}
