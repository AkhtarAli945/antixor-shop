import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Send, Sparkles, X } from 'lucide-react';
import api, { errMsg, money } from '../lib/api';
import ProductImage from './ProductImage.jsx';
import { useCart } from '../context/CartContext.jsx';

const HELLO = { role: 'assistant', content: 'Hi! I am the Antixor AI stylist. Ask me to find products, build an outfit or check an order.' };
const IDEAS = ['Outfit for a summer party', 'Show hoodies under $60', 'Where is my order?'];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([HELLO]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef(null);
  const { refresh } = useCart();

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth' });
  }, [msgs, open, busy]);

  const send = async (content) => {
    const value = content.trim();
    if (!value || busy) return;
    const next = [...msgs, { role: 'user', content: value }];
    setMsgs(next);
    setText('');
    setBusy(true);
    try {
      const { data } = await api.post('/agent/chat', { messages: next.map(({ role, content }) => ({ role, content })) });
      setMsgs([...next, { role: 'assistant', content: data.reply, products: data.products }]);
      if (data.cartUpdated) refresh();
    } catch (e) {
      setMsgs([...next, { role: 'assistant', content: errMsg(e) }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {!open && (
        <button onClick={() => setOpen(true)} aria-label="Open AI assistant" className="fixed bottom-4 right-4 z-50 grid h-14 w-14 place-items-center rounded-full bg-gold text-navy shadow-xl hover:bg-gold-600 sm:bottom-6 sm:right-6">
          <MessageCircle className="h-6 w-6" />
        </button>
      )}
      {open && (
        <section aria-label="AI shopping assistant" className="fixed inset-0 z-50 flex flex-col bg-white sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[34rem] sm:max-h-[calc(100vh-3rem)] sm:w-[24rem] sm:overflow-hidden sm:rounded-2xl sm:shadow-2xl sm:ring-1 sm:ring-navy/10">
          <header className="flex items-center gap-3 bg-navy px-4 py-3 text-white">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-gold text-navy"><Sparkles className="h-4 w-4" /></span>
            <div className="flex-1">
              <p className="text-sm font-semibold">Antixor AI stylist</p>
              <p className="text-xs text-white/60">Powered by Groq</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close assistant" className="grid h-10 w-10 place-items-center rounded-lg hover:bg-white/10"><X className="h-5 w-5" /></button>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto bg-cream p-4" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={m.role === 'user' ? 'flex justify-end' : ''}>
                <div className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${m.role === 'user' ? 'bg-navy text-white' : 'bg-white shadow-sm ring-1 ring-navy/5'}`}>{m.content}</div>
                {m.products?.length > 0 && (
                  <div className="mt-2 grid gap-2">
                    {m.products.map((p) => (
                      <Link key={p.id} to={`/product/${p.id}`} className="flex items-center gap-3 rounded-xl bg-white p-2 shadow-sm ring-1 ring-navy/5 hover:ring-gold">
                        <ProductImage category={p.category} product={{ name: p.name }} className="h-14 w-14 shrink-0 rounded-lg" iconClass="h-6 w-6" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{p.name}</span>
                          <span className="text-xs text-navy/60">{money(p.price)} &middot; {p.category}</span>
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && <div className="w-fit rounded-2xl bg-white px-4 py-2.5 text-sm text-navy/60 shadow-sm">Thinking...</div>}
            {msgs.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {IDEAS.map((s) => <button key={s} onClick={() => send(s)} className="rounded-full bg-white px-3 py-2 text-xs font-medium shadow-sm ring-1 ring-navy/10 hover:ring-gold">{s}</button>)}
              </div>
            )}
            <div ref={end} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex gap-2 border-t border-navy/10 bg-white p-3">
            <label htmlFor="chat-input" className="sr-only">Message</label>
            <input id="chat-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about products or orders" className="input" maxLength={500} />
            <button disabled={busy || !text.trim()} aria-label="Send" className="btn-gold !px-4"><Send className="h-4 w-4" /></button>
          </form>
        </section>
      )}
    </>
  );
}
