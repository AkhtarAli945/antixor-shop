import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DollarSign, Package, ShoppingBag, Users } from 'lucide-react';
import api, { errMsg, money } from '../../lib/api';
import ProductImage from '../../components/ProductImage.jsx';

export const STATUS_STYLE = { processing: 'bg-amber-100 text-amber-900', shipped: 'bg-blue-100 text-blue-900', delivered: 'bg-green-100 text-green-900', cancelled: 'bg-red-100 text-red-900' };

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/admin/stats').then((r) => setS(r.data)).catch((e) => setError(errMsg(e))); }, []);

  if (error) return <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>;
  if (!s) return <p className="text-sm text-navy/60">Loading dashboard...</p>;

  const max = Math.max(...s.last7.map((d) => d.total), 1);
  const cards = [
    [DollarSign, 'Total sales', money(s.totalSales), 'bg-gold/30'],
    [Package, 'Orders', s.orders, 'bg-blue-100'],
    [ShoppingBag, 'Products', s.products, 'bg-green-100'],
    [Users, 'Customers', s.customers, 'bg-rose-100'],
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold sm:text-3xl">Dashboard</h1>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {cards.map(([Icon, label, value, bg]) => (
          <div key={label} className="card p-4 sm:p-5">
            <span className={`grid h-10 w-10 place-items-center rounded-xl ${bg}`}><Icon className="h-5 w-5" /></span>
            <p className="mt-3 text-xs text-navy/60 sm:text-sm">{label}</p>
            <p className="text-xl font-bold sm:text-2xl">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="card p-5 lg:col-span-2">
          <h2 className="mb-4 font-semibold">Sales, last 7 days</h2>
          <div className="flex h-48 items-end gap-2 sm:gap-4" role="img" aria-label="Bar chart of sales for the last 7 days">
            {s.last7.map((d) => (
              <div key={d.label} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="text-[10px] text-navy/60 sm:text-xs">{d.total ? money(d.total).replace('.00', '') : ''}</span>
                <div className="w-full rounded-t-lg bg-gold" style={{ height: `${Math.max((d.total / max) * 140, d.total ? 6 : 3)}px`, opacity: d.total ? 1 : 0.35 }} />
                <span className="text-xs text-navy/70">{d.label}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="card p-5">
          <h2 className="mb-4 font-semibold">Orders by status</h2>
          <ul className="space-y-3">
            {Object.entries(s.status).map(([k, v]) => (
              <li key={k} className="flex items-center justify-between text-sm">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${STATUS_STYLE[k]}`}>{k}</span>
                <b>{v}</b>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="card p-5 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Recent orders</h2><Link to="/admin/orders" className="text-sm font-medium hover:text-gold-600">View all</Link></div>
          {s.recent.length === 0 && <p className="text-sm text-navy/60">No orders yet.</p>}
          <ul className="divide-y divide-navy/10">
            {s.recent.map((o) => (
              <li key={o._id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <span><b>#{o._id.slice(-6).toUpperCase()}</b> <span className="text-navy/60">{o.user?.name || o.shipping?.fullName}</span></span>
                <span className="flex items-center gap-3"><span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${STATUS_STYLE[o.status]}`}>{o.status}</span><b>{money(o.total)}</b></span>
              </li>
            ))}
          </ul>
        </section>
        <section className="card p-5">
          <h2 className="mb-3 font-semibold">Low stock</h2>
          {s.lowStock.length === 0 && <p className="text-sm text-navy/60">All products are well stocked.</p>}
          <ul className="space-y-3">
            {s.lowStock.map((p) => (
              <li key={p._id} className="flex items-center gap-3 text-sm">
                <ProductImage product={p} className="h-12 w-10 shrink-0 rounded-lg" iconClass="h-5 w-5" />
                <span className="min-w-0 flex-1 truncate">{p.name}</span>
                <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-900">{p.stock} left</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
