import { useState } from 'react';
import { Send } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../lib/api';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      toast.success((await api.post('/newsletter', { email })).data.message);
      setEmail('');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="bg-navy text-white">
      <div className="wrap flex flex-col items-start gap-5 py-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gold text-navy"><Send className="h-5 w-5" /></span>
          <div>
            <h2 className="text-lg font-semibold">Join our newsletter</h2>
            <p className="text-sm text-white/70">Get exclusive offers, new arrivals and style tips.</p>
          </div>
        </div>
        <form onSubmit={submit} className="flex w-full max-w-md overflow-hidden rounded-full bg-white p-1 md:w-auto md:min-w-[420px]">
          <label className="sr-only" htmlFor="nl-email">Email address</label>
          <input id="nl-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" className="min-h-[44px] min-w-0 flex-1 bg-transparent px-4 text-sm text-navy placeholder:text-navy/50 focus:outline-none" />
          <button disabled={busy} className="btn-gold">{busy ? 'Sending' : 'Subscribe'}</button>
        </form>
      </div>
    </section>
  );
}
