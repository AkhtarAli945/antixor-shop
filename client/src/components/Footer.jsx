import { Link } from 'react-router-dom';
import { Facebook, Instagram, Youtube } from 'lucide-react';
import { Logo } from './Navbar.jsx';

const COL = (title, items) => (
  <div>
    <h3 className="mb-3 text-sm font-semibold">{title}</h3>
    <ul className="space-y-2 text-sm text-white/70">
      {items.map(([label, to]) => <li key={label}><Link to={to} className="hover:text-gold">{label}</Link></li>)}
    </ul>
  </div>
);

export default function Footer() {
  return (
    <footer className="bg-navy text-white">
      <div className="wrap grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-white/70">Your one-stop destination for trendy fashion and lifestyle essentials.</p>
          <div className="mt-4 flex gap-3">
            {[[Facebook, 'Facebook'], [Instagram, 'Instagram'], [Youtube, 'YouTube']].map(([Icon, n]) => (
              <a key={n} href="#" aria-label={n} className="grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-gold hover:text-navy"><Icon className="h-4 w-4" /></a>
            ))}
          </div>
        </div>
        {COL('Quick links', [['Home', '/'], ['Shop', '/shop'], ['Categories', '/shop'], ['About', '/info/about'], ['Contact', '/contact']])}
        {COL('Customer service', [['Shipping policy', '/info/shipping-policy'], ['Return and refund', '/info/returns-refund'], ['FAQs', '/info/faqs'], ['Track order', '/orders'], ['Support', '/contact']])}
        <div>
          <h3 className="mb-3 text-sm font-semibold">Need help?</h3>
          <p className="text-sm text-white/70">Chat with our AI assistant any time using the yellow button, or write to us.</p>
          <Link to="/contact" className="btn-gold mt-4">Contact us</Link>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-col gap-2 py-4 text-xs text-white/60 sm:flex-row sm:justify-between">
          <p>&copy; {new Date().getFullYear()} Antixor shop.com. All rights reserved.</p>
          <p className="flex gap-4"><Link to="/info/privacy" className="hover:text-gold">Privacy policy</Link><Link to="/info/terms" className="hover:text-gold">Terms and conditions</Link></p>
        </div>
      </div>
    </footer>
  );
}
