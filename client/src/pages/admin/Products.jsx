import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg, money } from '../../lib/api';
import ProductImage from '../../components/ProductImage.jsx';

const CATS = ['women', 'men', 'kids', 'accessories', 'footwear'];
const EMPTY = { name: '', description: '', category: 'women', price: '', oldPrice: '', badge: '', stock: 50, sizes: '', colors: '', tags: '', featured: false, bestSeller: false, image: '' };

// Shrink big phone photos in the browser before upload (faster and cheaper)
function resizeToDataUrl(file, max = 1200) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.86));
    };
    img.onerror = () => reject(new Error('Could not read this image'));
    img.src = url;
  });
}

// Defined outside ProductForm so inputs keep focus while typing
const Field = ({ label, children, className = '' }) => <label className={`block text-sm font-medium ${className}`}>{label}{children}</label>;

function ProductForm({ initial, onClose, onSaved }) {
  const editing = Boolean(initial._id);
  const [f, setF] = useState(() => ({ ...EMPTY, ...initial, sizes: (initial.sizes || []).join(', '), colors: (initial.colors || []).join(', '), tags: (initial.tags || []).join(', '), oldPrice: initial.oldPrice || '' }));
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const upload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const image = await resizeToDataUrl(file);
      const { data } = await api.post('/admin/upload', { image });
      setF((cur) => ({ ...cur, image: data.url }));
      toast.success(data.storage === 'cloudinary' ? 'Photo uploaded to Cloudinary' : 'Photo uploaded');
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const body = { ...f };
      if (editing) await api.put(`/admin/products/${initial._id}`, body);
      else await api.post('/admin/products', body);
      toast.success(editing ? 'Product updated' : 'Product added');
      onSaved();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/60 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={editing ? 'Edit product' : 'Add product'}>
      <form onSubmit={submit} className="flex max-h-[95vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-navy/10 px-5 py-4">
          <h2 className="text-lg font-semibold">{editing ? 'Edit product' : 'Add product'}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-11 w-11 place-items-center rounded-lg hover:bg-navy/5"><X className="h-5 w-5" /></button>
        </div>
        <div className="grid flex-1 gap-4 overflow-y-auto p-5 sm:grid-cols-2">
          <Field label="Product photo" className="sm:col-span-2">
            <div className="mt-1 flex flex-wrap items-center gap-4">
              <ProductImage product={{ name: f.name, image: f.image }} category={f.category} className="h-28 w-24 shrink-0 rounded-xl" iconClass="h-8 w-8" />
              <div className="min-w-0 flex-1 space-y-2">
                <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => upload(e.target.files?.[0])} className="sr-only" id="photo-file" />
                <label htmlFor="photo-file" className="btn-line cursor-pointer"><ImagePlus className="h-4 w-4" /> {uploading ? 'Uploading...' : 'Upload photo'}</label>
                <input value={f.image} onChange={set('image')} placeholder="or paste an image URL" aria-label="Image URL" className="input font-normal" />
              </div>
            </div>
          </Field>
          <Field label="Name" className="sm:col-span-2"><input required value={f.name} onChange={set('name')} className="input mt-1 font-normal" /></Field>
          <Field label="Description" className="sm:col-span-2"><textarea rows={3} value={f.description} onChange={set('description')} className="input mt-1 font-normal" /></Field>
          <Field label="Category"><select value={f.category} onChange={set('category')} className="input mt-1 font-normal capitalize">{CATS.map((c) => <option key={c} value={c}>{c}</option>)}</select></Field>
          <Field label="Stock (quantity)"><input type="number" min="0" required value={f.stock} onChange={set('stock')} className="input mt-1 font-normal" /></Field>
          <Field label="Price"><input type="number" min="0" step="0.01" required value={f.price} onChange={set('price')} className="input mt-1 font-normal" /></Field>
          <Field label="Old price (for discount, optional)"><input type="number" min="0" step="0.01" value={f.oldPrice} onChange={set('oldPrice')} className="input mt-1 font-normal" /></Field>
          <Field label="Badge (e.g. New, -20%)"><input value={f.badge} onChange={set('badge')} className="input mt-1 font-normal" /></Field>
          <Field label="Sizes (comma separated)"><input value={f.sizes} onChange={set('sizes')} placeholder="S, M, L, XL" className="input mt-1 font-normal" /></Field>
          <Field label="Colors (comma separated)"><input value={f.colors} onChange={set('colors')} placeholder="Black, Navy" className="input mt-1 font-normal" /></Field>
          <Field label="Search tags (comma separated)"><input value={f.tags} onChange={set('tags')} placeholder="jacket, denim, winter" className="input mt-1 font-normal" /></Field>
          <div className="flex flex-wrap gap-6 sm:col-span-2">
            <label className="flex min-h-[44px] items-center gap-2 text-sm"><input type="checkbox" checked={f.featured} onChange={set('featured')} className="h-4 w-4" /> Show in Featured</label>
            <label className="flex min-h-[44px] items-center gap-2 text-sm"><input type="checkbox" checked={f.bestSeller} onChange={set('bestSeller')} className="h-4 w-4" /> Show in Best sellers</label>
          </div>
        </div>
        <div className="flex justify-end gap-3 border-t border-navy/10 px-5 py-4">
          <button type="button" onClick={onClose} className="btn-line">Cancel</button>
          <button disabled={busy || uploading} className="btn-gold">{busy ? 'Saving...' : editing ? 'Save changes' : 'Add product'}</button>
        </div>
      </form>
    </div>
  );
}

export default function AdminProducts() {
  const [products, setProducts] = useState(null);
  const [q, setQ] = useState('');
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');

  const load = (query = q) => api.get('/admin/products', { params: { q: query || undefined } }).then((r) => setProducts(r.data)).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(''); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/products/${p._id}`);
      toast.success('Product deleted');
      load();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold sm:text-3xl">Products {products && <span className="text-base font-normal text-navy/60">({products.length})</span>}</h1>
        <button onClick={() => setForm({})} className="btn-gold"><Plus className="h-4 w-4" /> Add product</button>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex max-w-md items-center rounded-xl bg-white ring-1 ring-navy/15 focus-within:ring-navy" role="search">
        <label htmlFor="pq" className="sr-only">Search products</label>
        <input id="pq" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products by name" className="min-h-[44px] flex-1 bg-transparent px-4 text-sm focus:outline-none" />
        <button className="grid h-11 w-11 place-items-center" aria-label="Search"><Search className="h-4 w-4" /></button>
      </form>
      {error && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {products === null && !error && <p className="text-sm text-navy/60">Loading products...</p>}
      {products?.length === 0 && <div className="card p-10 text-center text-sm text-navy/70">No products found.</div>}
      <ul className="grid gap-3 xl:grid-cols-2">
        {products?.map((p) => (
          <li key={p._id} className="card flex items-center gap-3 p-3 sm:gap-4 sm:p-4">
            <ProductImage product={p} className="h-20 w-16 shrink-0 rounded-xl sm:h-24 sm:w-20" iconClass="h-6 w-6" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{p.name}</p>
              <p className="text-xs capitalize text-navy/60">{p.category}{p.badge ? ` · ${p.badge}` : ''}</p>
              <p className="mt-1 text-sm"><b>{money(p.price)}</b>{p.oldPrice > 0 && <span className="ml-2 text-navy/50 line-through">{money(p.oldPrice)}</span>}</p>
              <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.stock <= 5 ? 'bg-red-100 text-red-900' : 'bg-green-100 text-green-900'}`}>{p.stock} in stock</span>
            </div>
            <div className="flex flex-col gap-1 sm:flex-row">
              <button onClick={() => setForm(p)} aria-label={`Edit ${p.name}`} className="grid h-11 w-11 place-items-center rounded-lg ring-1 ring-navy/15 hover:ring-navy"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => remove(p)} aria-label={`Delete ${p.name}`} className="grid h-11 w-11 place-items-center rounded-lg text-red-700 ring-1 ring-red-200 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
            </div>
          </li>
        ))}
      </ul>
      {form && <ProductForm initial={form} onClose={() => setForm(null)} onSaved={() => { setForm(null); load(); }} />}
    </div>
  );
}
