import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import ProductCard from '../components/ProductCard.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';

export default function Wishlist() {
  const { ids } = useWishlist();
  const [products, setProducts] = useState([]);
  useEffect(() => {
    if (!ids.length) return setProducts([]);
    api.get('/products', { params: { ids: ids.join(','), limit: 48 } }).then((r) => setProducts(r.data.products)).catch(() => {});
  }, [ids]);
  return (
    <div className="wrap py-8">
      <h1 className="mb-6 text-2xl font-semibold sm:text-3xl">Wishlist</h1>
      {!ids.length ? (
        <div className="card p-10 text-center"><p className="font-medium">Nothing saved yet.</p><p className="mt-1 text-sm text-navy/60">Tap the heart on any product to save it here.</p><Link to="/shop" className="btn-gold mt-4">Browse products</Link></div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">{products.filter((p) => ids.includes(p._id)).map((p) => <ProductCard key={p._id} product={p} />)}</div>
      )}
    </div>
  );
}
