import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Package, ShoppingBag, Store } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

const TABS = [
  { to: '/admin', label: 'Dashboard', Icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', Icon: ShoppingBag },
  { to: '/admin/orders', label: 'Orders', Icon: Package },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-cream">
      <header className="sticky top-0 z-30 bg-navy text-white shadow-md">
        <div className="wrap flex items-center gap-4 py-3">
          <Link to="/admin" className="leading-none">
            <span className="block text-xl font-bold">Antixor</span>
            <span className="block text-[10px] text-gold">admin panel</span>
          </Link>
          <nav className="ml-4 hidden gap-1 md:flex" aria-label="Admin">
            {TABS.map(({ to, label, Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${isActive ? 'bg-white/15 text-gold' : 'text-white/80 hover:bg-white/10'}`}>
                <Icon className="h-4 w-4" /> {label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <span className="hidden text-sm text-white/70 lg:block">{user?.email}</span>
            <Link to="/" className="flex min-h-[44px] items-center gap-2 rounded-lg px-3 text-sm hover:bg-white/10"><Store className="h-4 w-4" /><span className="hidden sm:inline">View store</span></Link>
            <button onClick={() => { logout(); navigate('/'); }} className="flex min-h-[44px] items-center gap-2 rounded-lg px-3 text-sm hover:bg-white/10"><LogOut className="h-4 w-4" /><span className="hidden sm:inline">Sign out</span></button>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto border-t border-white/10 px-3 py-2 md:hidden" aria-label="Admin">
          {TABS.map(({ to, label, Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex min-h-[44px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 text-sm font-medium ${isActive ? 'bg-white/15 text-gold' : 'text-white/80'}`}>
              <Icon className="h-4 w-4" /> {label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="wrap py-6 sm:py-8"><Outlet /></main>
    </div>
  );
}
