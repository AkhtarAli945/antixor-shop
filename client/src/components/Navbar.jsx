import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, LayoutDashboard, LogOut, Menu, Package, Search, ShoppingCart, User, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';

const LINKS = [
  ['Home', '/'], ['Shop', '/shop'], ['Women', '/shop?category=women'], ['Men', '/shop?category=men'],
  ['Kids', '/shop?category=kids'], ['Accessories', '/shop?category=accessories'], ['About', '/info/about'], ['Contact', '/contact'],
];

export function Logo({ className = '' }) {
  return (
    <Link to="/" className={`leading-none ${className}`} aria-label="Antixor home">
      <span className="block text-2xl font-bold tracking-tight">Antixor</span>
      <span className="block text-[10px] text-gold">shop.com</span>
    </Link>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { count } = useCart();
  const wish = useWishlist();

  const search = (e) => {
    e.preventDefault();
    navigate(`/shop?q=${encodeURIComponent(q.trim())}`);
    setOpen(false);
  };
  const signOut = () => {
    logout();
    setMenu(false);
    setOpen(false);
    toast.success('You have been signed out');
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-navy text-white shadow-md">
      <div className="wrap flex items-center gap-3 py-3 lg:gap-6">
        <button className="grid h-11 w-11 place-items-center rounded-lg hover:bg-white/10 lg:hidden" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
          {open ? <X /> : <Menu />}
        </button>
        <Logo />
        <form onSubmit={search} className="mx-2 hidden flex-1 md:block lg:max-w-xl" role="search">
          <label htmlFor="site-search" className="sr-only">Search products</label>
          <div className="flex items-center rounded-lg bg-white/10 pr-1 ring-1 ring-white/10 focus-within:ring-gold">
            <input id="site-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for products, brands and more..." className="min-h-[44px] w-full bg-transparent px-4 text-sm placeholder:text-white/60 focus:outline-none" />
            <button className="grid h-10 w-10 place-items-center" aria-label="Search"><Search className="h-4 w-4" /></button>
          </div>
        </form>
        <nav className="ml-auto flex items-center gap-1 sm:gap-2" aria-label="Account">
          <div className="relative">
            <button onClick={() => setMenu(!menu)} className="grid h-11 w-11 place-items-center rounded-lg hover:bg-white/10" aria-label="Account menu" aria-expanded={menu}>
              <User className="h-5 w-5" />
            </button>
            {menu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMenu(false)} />
                <div className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-xl bg-white py-2 text-sm text-navy shadow-xl">
                  {user ? (
                    <>
                      <p className="truncate px-4 pb-2 pt-1 font-semibold">Hi, {user.name.split(' ')[0]}</p>
                      {user.role === 'admin' && <Link onClick={() => setMenu(false)} to="/admin" className="flex items-center gap-2 px-4 py-2.5 font-semibold text-gold-600 hover:bg-cream"><LayoutDashboard className="h-4 w-4" /> Admin panel</Link>}
                      <Link onClick={() => setMenu(false)} to="/orders" className="flex items-center gap-2 px-4 py-2.5 hover:bg-cream"><Package className="h-4 w-4" /> My orders</Link>
                      <Link onClick={() => setMenu(false)} to="/wishlist" className="flex items-center gap-2 px-4 py-2.5 hover:bg-cream"><Heart className="h-4 w-4" /> Wishlist</Link>
                      <button onClick={signOut} className="flex w-full items-center gap-2 px-4 py-2.5 text-left hover:bg-cream"><LogOut className="h-4 w-4" /> Sign out</button>
                    </>
                  ) : (
                    <>
                      <Link onClick={() => setMenu(false)} to="/login" className="block px-4 py-2.5 hover:bg-cream">Sign in</Link>
                      <Link onClick={() => setMenu(false)} to="/signup" className="block px-4 py-2.5 hover:bg-cream">Create account</Link>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
          <Link to="/wishlist" className="relative grid h-11 w-11 place-items-center rounded-lg hover:bg-white/10" aria-label="Wishlist">
            <Heart className="h-5 w-5" />
            {wish.ids.length > 0 && <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-navy">{wish.ids.length}</span>}
          </Link>
          <Link to="/cart" className="relative grid h-11 w-11 place-items-center rounded-lg hover:bg-white/10" aria-label={`Cart, ${count} items`}>
            <ShoppingCart className="h-5 w-5" />
            {count > 0 && <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-navy">{count}</span>}
          </Link>
        </nav>
      </div>
      <nav className="hidden border-t border-white/10 lg:block" aria-label="Main">
        <ul className="wrap flex gap-8 py-2.5 text-xs font-medium text-white/85">
          {LINKS.map(([label, to]) => <li key={label}><Link to={to} className="hover:text-gold">{label}</Link></li>)}
        </ul>
      </nav>
      {open && (
        <div className="border-t border-white/10 bg-navy lg:hidden">
          <form onSubmit={search} className="wrap pt-3 md:hidden" role="search">
            <label htmlFor="m-search" className="sr-only">Search products</label>
            <input id="m-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products..." className="min-h-[44px] w-full rounded-lg bg-white/10 px-4 text-sm placeholder:text-white/60 focus:outline-none focus:ring-1 focus:ring-gold" />
          </form>
          <ul className="wrap grid grid-cols-2 gap-1 py-3 sm:grid-cols-3">
            {LINKS.map(([label, to]) => <li key={label}><Link onClick={() => setOpen(false)} to={to} className="block rounded-lg px-3 py-3 text-sm hover:bg-white/10">{label}</Link></li>)}
            <li>
              {user ? <button onClick={signOut} className="block w-full rounded-lg px-3 py-3 text-left text-sm text-gold hover:bg-white/10">Sign out</button> : <Link onClick={() => setOpen(false)} to="/login" className="block rounded-lg px-3 py-3 text-sm text-gold hover:bg-white/10">Sign in</Link>}
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
