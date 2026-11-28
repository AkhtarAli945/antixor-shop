import { Star } from 'lucide-react';

export default function Stars({ value = 0, count, size = 'h-3.5 w-3.5' }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`Rated ${value} out of 5`}>
      <span className="flex">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} className={`${size} ${n <= Math.round(value) ? 'fill-gold text-gold' : 'text-navy/25'}`} />
        ))}
      </span>
      {count !== undefined && <span className="text-xs text-navy/60">({count})</span>}
    </span>
  );
}
