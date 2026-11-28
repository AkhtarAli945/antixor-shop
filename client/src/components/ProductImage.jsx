import { useState } from 'react';
import { Baby, Footprints, Shirt, ShoppingBag, Glasses } from 'lucide-react';

// Shows the real photo when product.image is set, otherwise a branded placeholder tile.
export const ART = {
  women: { Icon: Shirt, bg: 'from-amber-100 to-gold' },
  men: { Icon: Shirt, bg: 'from-slate-200 to-navy-700 text-white' },
  kids: { Icon: Baby, bg: 'from-orange-100 to-amber-300' },
  accessories: { Icon: ShoppingBag, bg: 'from-cream-200 to-forest-700 text-white' },
  footwear: { Icon: Footprints, bg: 'from-stone-200 to-stone-400' },
};

export default function ProductImage({ product, category, className = '', iconClass = 'h-1/3 w-1/3' }) {
  const [bad, setBad] = useState(false);
  const art = ART[category || product?.category] || ART.women;
  if (product?.image && !bad) {
    return <img src={product.image} alt={product.name} loading="lazy" onError={() => setBad(true)} className={`object-cover ${className}`} />;
  }
  const { Icon } = art;
  return (
    <div role="img" aria-label={product?.name || category} className={`grid place-items-center bg-gradient-to-br ${art.bg} ${className}`}>
      <Icon className={`${iconClass} opacity-80`} strokeWidth={1.2} />
    </div>
  );
}
