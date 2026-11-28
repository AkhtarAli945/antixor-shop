import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg } from '../lib/api';
import { useAuth } from './AuthContext';

const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [items, setItems] = useState([]);

  const refresh = useCallback(async () => {
    if (!user) return setItems([]);
    try {
      setItems((await api.get('/cart')).data.items);
    } catch {
      setItems([]);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const run = async (fn, okMsg) => {
    try {
      setItems((await fn()).data.items);
      if (okMsg) toast.success(okMsg);
      return true;
    } catch (e) {
      toast.error(errMsg(e));
      return false;
    }
  };

  const add = (product, qty = 1, size = '') => {
    if (!user) {
      toast('Please sign in to add items to your cart');
      navigate('/login', { state: { from: location.pathname + location.search } });
      return false;
    }
    return run(() => api.post('/cart', { productId: product._id, qty, size: size || product.sizes?.[0] || '' }), 'Added to cart');
  };
  const update = (itemId, qty) => run(() => api.put(`/cart/${itemId}`, { qty }));
  const remove = (itemId) => run(() => api.delete(`/cart/${itemId}`), 'Removed');

  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.qty * i.product.price, 0);
  const shipping = items.length && subtotal < 50 ? 5 : 0;

  return <Ctx.Provider value={{ items, count, subtotal, shipping, total: subtotal + shipping, add, update, remove, refresh }}>{children}</Ctx.Provider>;
}
