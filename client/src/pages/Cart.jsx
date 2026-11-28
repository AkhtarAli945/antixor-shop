import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import ProductImage from '../components/ProductImage.jsx';
import { useCart } from '../context/CartContext.jsx';
import { money } from '../lib/api';

export default function Cart() {
  const { items, subtotal, shipping, total, update, remove } = useCart();
  if (!items.length) {
    return (
      <div className="wrap py-20 text-center">
        <h1 className="text-2xl font-semibold">Your cart is empty</h1>
        <p className="mt-2 text-sm text-navy/60">Add something you love and it will show up here.</p>
        <Link to="/shop" className="btn-gold mt-6">Start shopping</Link>
      </div>
    );
  }
  return (
    <div className="wrap py-8">
      <h1 className="mb-6 text-2xl font-semibold sm:text-3xl">Shopping cart</h1>
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <ul className="space-y-3">
          {items.map((i) => (
            <li key={i._id} className="card flex gap-4 p-3 sm:p-4">
              <Link to={`/product/${i.product._id}`} className="shrink-0"><ProductImage product={i.product} className="h-24 w-20 rounded-xl sm:h-28 sm:w-24" iconClass="h-8 w-8" /></Link>
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                <div className="flex justify-between gap-2">
                  <div className="min-w-0">
                    <Link to={`/product/${i.product._id}`} className="block truncate text-sm font-medium hover:text-gold-600">{i.product.name}</Link>
                    <p className="text-xs text-navy/60">{i.size ? `Size ${i.size}` : i.product.category}</p>
                  </div>
                  <p className="text-sm font-bold">{money(i.product.price * i.qty)}</p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center rounded-full ring-1 ring-navy/20">
                    <button onClick={() => update(i._id, i.qty - 1)} disabled={i.qty <= 1} className="grid h-10 w-10 place-items-center disabled:opacity-40" aria-label="Decrease quantity"><Minus className="h-4 w-4" /></button>
                    <span className="w-7 text-center text-sm">{i.qty}</span>
                    <button onClick={() => update(i._id, i.qty + 1)} disabled={i.qty >= 10} className="grid h-10 w-10 place-items-center disabled:opacity-40" aria-label="Increase quantity"><Plus className="h-4 w-4" /></button>
                  </div>
                  <button onClick={() => remove(i._id)} className="flex min-h-[44px] items-center gap-1 px-2 text-sm text-red-700 hover:underline"><Trash2 className="h-4 w-4" /> Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <aside className="card h-fit space-y-3 p-5">
          <h2 className="font-semibold">Order summary</h2>
          <div className="flex justify-between text-sm"><span>Subtotal</span><span>{money(subtotal)}</span></div>
          <div className="flex justify-between text-sm"><span>Shipping</span><span>{shipping ? money(shipping) : 'Free'}</span></div>
          {shipping > 0 && <p className="text-xs text-navy/60">Add {money(50 - subtotal)} more for free shipping.</p>}
          <div className="flex justify-between border-t border-navy/10 pt-3 font-bold"><span>Total</span><span>{money(total)}</span></div>
          <Link to="/checkout" className="btn-gold w-full">Proceed to checkout</Link>
        </aside>
      </div>
    </div>
  );
}
