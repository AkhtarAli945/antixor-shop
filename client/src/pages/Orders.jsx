import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import api from '../lib/api';
import { money } from '../lib/api';

const STATUS = { processing: 'bg-amber-100 text-amber-800', shipped: 'bg-blue-100 text-blue-800', delivered: 'bg-green-100 text-green-800', cancelled: 'bg-red-100 text-red-800' };

export default function Orders() {
  const { state } = useLocation();
  const [orders, setOrders] = useState(null);
  useEffect(() => { api.get('/orders').then((r) => setOrders(r.data)).catch(() => setOrders([])); }, []);

  return (
    <div className="wrap py-8">
      {state?.placed && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl bg-green-50 p-4 text-green-900" role="status">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="text-sm"><b>Thank you! Your order was placed.</b> Order number ends in {state.placed.slice(-6)}. You can track it below.</p>
        </div>
      )}
      <h1 className="mb-6 text-2xl font-semibold sm:text-3xl">My orders</h1>
      {orders === null && <p className="text-sm text-navy/60">Loading...</p>}
      {orders?.length === 0 && <div className="card p-10 text-center"><p className="font-medium">No orders yet.</p><Link to="/shop" className="btn-gold mt-4">Start shopping</Link></div>}
      <ul className="space-y-4">
        {orders?.map((o) => (
          <li key={o._id} className="card p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><p className="text-sm font-semibold">Order #{o._id.slice(-6).toUpperCase()}</p><p className="text-xs text-navy/60">{new Date(o.createdAt).toLocaleDateString()}</p></div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${STATUS[o.status]}`}>{o.status}</span>
            </div>
            <ul className="mt-3 space-y-1 text-sm text-navy/80">{o.items.map((i, k) => <li key={k} className="flex justify-between gap-2"><span className="truncate">{i.qty} x {i.name}{i.size ? ` (${i.size})` : ''}</span><span>{money(i.price * i.qty)}</span></li>)}</ul>
            <p className="mt-3 flex justify-between border-t border-navy/10 pt-3 text-sm font-bold"><span>Total ({o.paymentMethod === 'cod' ? 'cash on delivery' : 'card'})</span><span>{money(o.total)}</span></p>
          </li>
        ))}
      </ul>
    </div>
  );
}
