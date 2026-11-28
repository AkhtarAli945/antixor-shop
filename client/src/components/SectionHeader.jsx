import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function SectionHeader({ title, subtitle, to = '/shop', link = 'View all' }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-xl font-semibold sm:text-2xl">{title}</h2>
        {subtitle && <p className="mt-0.5 text-sm text-navy/60">{subtitle}</p>}
      </div>
      {link && (
        <Link to={to} className="flex shrink-0 items-center gap-1 text-sm font-medium hover:text-gold-600">
          {link} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
