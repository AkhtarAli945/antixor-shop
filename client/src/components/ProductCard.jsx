import { Link } from 'react-router-dom';
import { Heart, ShoppingCart } from 'lucide-react';
import ProductImage from './ProductImage.jsx';
import Stars from './Stars.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { money } from '../lib/api';

export default function ProductCard({ product: p }) {
  const wish = useWishlist();
  const { add } = useCart();
  const liked = wish.has(p._id);
  return (
    <article className="card group relative flex flex-col overflow-hidden">
      <Link to={`/product/${p._id}`} className="relative block">
        <ProductImage product={p} className="aspect-[4/5] w-full" />
        {p.badge && (
          <span className={`absolute left-2 top-2 rounded-md px-2 py-0.5 text-[11px] font-semibold ${p.badge.startsWith('-') ? 'bg-gold text-navy' : 'bg-navy text-white'}`}>{p.badge}</span>
        )}
      </Link>
      <button
        onClick={() => wish.toggle(p._id)}
        aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
        aria-pressed={liked}
        className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow hover:bg-white"
      >
        <Heart className={`h-4 w-4 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
      </button>
      <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
        <Link to={`/product/${p._id}`} className="line-clamp-1 text-sm font-medium hover:text-gold-600">{p.name}</Link>
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-bold">{money(p.price)}</span>
          {p.oldPrice > 0 && <span className="text-xs text-navy/50 line-through">{money(p.oldPrice)}</span>}
        </div>
        <Stars value={p.rating} count={p.numReviews} />
        <button onClick={() => add(p)} className="btn-navy mt-2 !min-h-[40px] !py-2 text-xs">
          <ShoppingCart className="h-4 w-4" /> Add to cart
        </button>
      </div>
    </article>
  );
}
