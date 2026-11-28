import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg, money } from '../../lib/api';
import { STATUS_STYLE } from './Dashboard.jsx';

const STATUSES = ['processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setOrders(null);
    api.get('/admin/orders', { params: { status: filter || undefined } }).then((r) => setOrders(r.data)).catch((e) => setError(errMsg(e)));
  }, [filter]);

  const change = async (id, status) => {
    try {
      const { data } = await api.put(`/admin/orders/${id}/status`, { status });
      setOrders((cur) => cur.map((o) => (o._id === id ? data : o)).filter((o) => !filter || o.status === filter));
      toast.success(`Order marked ${status}`);
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold sm:text-3xl">Orders</h1>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {['', ...STATUSES].map((s) => (
          <button key={s || 'all'} onClick={() => setFilter(s)} aria-pressed={filter === s} className={`min-h-[44px] rounded-full px-4 text-sm font-medium capitalize ${filter === s ? 'bg-navy text-white' : 'bg-white ring-1 ring-navy/15 hover:ring-navy'}`}>{s || 'All'}</button>
        ))}
      </div>
      {error && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {orders === null && !error && <p className="text-sm text-navy/60">Loading orders...</p>}
      {orders?.length === 0 && <div className="card p-10 text-center text-sm text-navy/70">No orders found.</div>}
      <ul className="space-y-4">
        {orders?.map((o) => (
          <li key={o._id} className="card p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">Order #{o._id.slice(-6).toUpperCase()}</p>
                <p className="text-xs text-navy/60">{new Date(o.createdAt).toLocaleString()} &middot; {o.user?.email || 'guest'}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${STATUS_STYLE[o.status]}`}>{o.status}</span>
                <label className="sr-only" htmlFor={`st-${o._id}`}>Change status</label>
                <select id={`st-${o._id}`} value={o.status} onChange={(e) => change(o._id, e.target.value)} className="input !w-auto capitalize">
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <ul className="space-y-1 text-sm">
                {o.items.map((i, k) => <li key={k} className="flex justify-between gap-2"><span className="truncate">{i.qty} x {i.name}{i.size ? ` (${i.size})` : ''}</span><span>{money(i.price * i.qty)}</span></li>)}
                <li className="flex justify-between border-t border-navy/10 pt-2 font-bold"><span>Total ({o.paymentMethod === 'cod' ? 'cash on delivery' : 'card'})</span><span>{money(o.total)}</span></li>
              </ul>
              <div className="text-sm text-navy/80">
                <p className="font-medium text-navy">{o.shipping?.fullName}</p>
                <p>{o.shipping?.phone}</p>
                <p>{o.shipping?.address}, {o.shipping?.city} {o.shipping?.postalCode}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
