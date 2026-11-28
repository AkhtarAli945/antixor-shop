import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg, money } from '../lib/api';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Checkout() {
  const { items, subtotal, shipping, total, refresh } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [pay, setPay] = useState('cod');
  const [f, setF] = useState({ fullName: user?.name || '', phone: '', address: '', city: '', postalCode: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  if (!items.length) return <div className="wrap py-20 text-center"><p className="font-medium">Your cart is empty.</p><Link to="/shop" className="btn-gold mt-4">Go shopping</Link></div>;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post('/orders', { shipping: f, paymentMethod: pay });
      await refresh();
      toast.success('Order placed');
      navigate('/orders', { state: { placed: data._id }, replace: true });
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const field = (k, label, props = {}) => (
    <label className="block text-sm font-medium">{label}<input required={k !== 'postalCode'} value={f[k]} onChange={set(k)} className="input mt-1 font-normal" {...props} /></label>
  );

  return (
    <div className="wrap py-8">
      <h1 className="mb-6 text-2xl font-semibold sm:text-3xl">Checkout</h1>
      <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="mb-4 font-semibold">Shipping details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {field('fullName', 'Full name', { autoComplete: 'name' })}
              {field('phone', 'Phone', { type: 'tel', autoComplete: 'tel' })}
              <div className="sm:col-span-2">{field('address', 'Address', { autoComplete: 'street-address' })}</div>
              {field('city', 'City', { autoComplete: 'address-level2' })}
              {field('postalCode', 'Postal code (optional)', { autoComplete: 'postal-code' })}
            </div>
          </section>
          <fieldset className="card p-5">
            <legend className="sr-only">Payment method</legend>
            <h2 className="mb-4 font-semibold">Payment</h2>
            {[['cod', 'Cash on delivery', 'Pay when your order arrives.'], ['card', 'Card (demo)', 'Demo only. No real payment is taken in this project.']].map(([k, l, d]) => (
              <label key={k} className={`mb-2 flex cursor-pointer items-start gap-3 rounded-xl p-3 ring-1 ${pay === k ? 'bg-gold/10 ring-gold' : 'ring-navy/15'}`}>
                <input type="radio" name="pay" checked={pay === k} onChange={() => setPay(k)} className="mt-1" />
                <span className="text-sm"><b className="block">{l}</b><span className="text-navy/60">{d}</span></span>
              </label>
            ))}
          </fieldset>
        </div>
        <aside className="card h-fit space-y-3 p-5">
          <h2 className="font-semibold">Order summary</h2>
          <ul className="space-y-1 text-sm text-navy/80">{items.map((i) => <li key={i._id} className="flex justify-between gap-2"><span className="truncate">{i.qty} x {i.product.name}</span><span>{money(i.qty * i.product.price)}</span></li>)}</ul>
          <div className="flex justify-between border-t border-navy/10 pt-3 text-sm"><span>Subtotal</span><span>{money(subtotal)}</span></div>
          <div className="flex justify-between text-sm"><span>Shipping</span><span>{shipping ? money(shipping) : 'Free'}</span></div>
          <div className="flex justify-between border-t border-navy/10 pt-3 font-bold"><span>Total</span><span>{money(total)}</span></div>
          <button disabled={busy} className="btn-gold w-full">{busy ? 'Placing order...' : 'Place order'}</button>
        </aside>
      </form>
    </div>
  );
}
