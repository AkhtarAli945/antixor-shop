import { createContext, useContext, useEffect, useState } from 'react';

const Ctx = createContext(null);
export const useWishlist = () => useContext(Ctx);
const KEY = 'antixor_wishlist';

export function WishlistProvider({ children }) {
  const [ids, setIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(ids));
  }, [ids]);
  const toggle = (id) => setIds((cur) => (cur.includes(id) ? cur.filter((i) => i !== id) : [...cur, id]));
  return <Ctx.Provider value={{ ids, has: (id) => ids.includes(id), toggle }}>{children}</Ctx.Provider>;
}
