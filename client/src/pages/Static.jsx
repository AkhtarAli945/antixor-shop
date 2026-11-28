import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg } from '../lib/api';

const PAGES = {
  about: ['About Antixor', ['Antixor is a fashion store for women, men and kids. We design our range around everyday moments: work, weekends and celebrations.', 'Our AI stylist helps you find the right piece, build a full outfit and check on your order, any time of day.']],
  'shipping-policy': ['Shipping policy', ['Orders over $50 ship free. Orders under $50 have a flat $5 shipping fee.', 'Most orders are packed within 1 to 2 business days. You can follow your order status on the My orders page.']],
  'returns-refund': ['Return and refund', ['You can return unworn items within 30 days of delivery for a full refund.', 'Contact support with your order number and we will arrange the pickup.']],
  faqs: ['FAQs', ['How do I track my order? Sign in and open My orders.', 'Which payment methods do you accept? Cash on delivery, and card payments in the live version.', 'Can I change my order? Contact support within 12 hours of placing it.']],
  privacy: ['Privacy policy', ['We only collect the details we need to process your orders and improve the store. We never sell your data.']],
  terms: ['Terms and conditions', ['By using this site you agree to our ordering, shipping and returns policies. Prices are shown in USD.']],
};

export function Info() {
  const { slug } = useParams();
  const page = PAGES[slug];
  if (!page) return <NotFound />;
  return (
    <div className="wrap max-w-3xl py-12">
      <h1 className="mb-5 text-3xl font-semibold">{page[0]}</h1>
      <div className="space-y-4 leading-relaxed text-navy/80">{page[1].map((t, i) => <p key={i}>{t}</p>)}</div>
      <Link to="/contact" className="btn-gold mt-8">Need more help? Contact us</Link>
    </div>
  );
}

export function Contact() {
  const [f, setF] = useState({ name: '', email: '', subject: '', message: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      toast.success((await api.post('/contact', f)).data.message);
      setF({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="wrap max-w-2xl py-12">
      <h1 className="text-3xl font-semibold">Contact us</h1>
      <p className="mb-6 mt-1 text-sm text-navy/60">We reply within 24 hours. For instant answers, try the AI assistant.</p>
      <form onSubmit={submit} className="card space-y-4 p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">Name<input required value={f.name} onChange={set('name')} className="input mt-1 font-normal" /></label>
          <label className="block text-sm font-medium">Email<input required type="email" value={f.email} onChange={set('email')} className="input mt-1 font-normal" /></label>
        </div>
        <label className="block text-sm font-medium">Subject<input value={f.subject} onChange={set('subject')} className="input mt-1 font-normal" /></label>
        <label className="block text-sm font-medium">Message<textarea required rows={5} value={f.message} onChange={set('message')} className="input mt-1 font-normal" /></label>
        <button disabled={busy} className="btn-gold w-full sm:w-auto">{busy ? 'Sending...' : 'Send message'}</button>
      </form>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="wrap py-24 text-center">
      <p className="text-6xl font-bold text-gold">404</p>
      <h1 className="mt-2 text-xl font-semibold">This page does not exist</h1>
      <Link to="/" className="btn-navy mt-6">Back to home</Link>
    </div>
  );
}
