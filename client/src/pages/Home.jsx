
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Headphones, RotateCcw, ShieldCheck, ShoppingBag, Shirt, Glasses, Truck } from 'lucide-react';
import api from '../lib/api';
import ProductCard from '../components/ProductCard.jsx';
import ProductImage from '../components/ProductImage.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import Stars from '../components/Stars.jsx';
import Newsletter from '../components/Newsletter.jsx';

// Real photos go in client/public/images (see README.txt there). Missing files fall back gracefully.
const HERO_IMG = import.meta.env.VITE_HERO_IMAGE || '/images/hero.jpg';
const TRUST = [
  [Truck, 'Free shipping', 'On orders $50+'],
  [RotateCcw, 'Easy returns', 'Within 30 days'],
  [ShieldCheck, 'Secure payments', '100% secure'],
  [Headphones, '24/7 support', 'We are here to help'],
];
const CATS = [['Women', 'women'], ['Men', 'men'], ['Kids', 'kids'], ['Accessories', 'accessories'], ['Footwear', 'footwear']];
const BRANDS = ['NIKE', 'adidas', 'ZARA', 'H&M', 'PUMA', "LEVI'S"];

const Grid = ({ items, loading }) => (
  <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
    {loading ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="card aspect-[3/4] animate-pulse bg-navy/5" />) : items.map((p) => <ProductCard key={p._id} product={p} />)}
  </div>
);

// Banner with an optional photo background. If the photo file is missing, the fallback decoration shows instead.
function Banner({ src, pos = 'object-center', overlay, fallback, className = '', children }) {
  const [ok, setOk] = useState(true);
  return (
    <div className={`relative overflow-hidden rounded-2xl ${className}`}>
      {ok ? (
        <>
          <img src={src} alt="" onError={() => setOk(false)} className={`absolute inset-0 h-full w-full object-cover ${pos}`} />
          <div className={`absolute inset-0 bg-gradient-to-r ${overlay}`} aria-hidden="true" />
        </>
      ) : (
        fallback
      )}
      <div className="relative">{children}</div>
    </div>
  );
}

function CategoryTile({ label, k, product }) {
  const [step, setStep] = useState(0); // 0: your photo, 1: a product photo of that category, 2: icon
  const sources = [`/images/category-${k}.jpg`, product?.image].filter(Boolean);
  const src = sources[step];
  return (
    <Link to={`/shop?category=${k}`} className="card group overflow-hidden">
      <div className="relative aspect-[5/6] overflow-hidden">
        {src ? (
          <img src={src} alt="" onError={() => setStep(step + 1)} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
        ) : (
          <ProductImage category={k} className="h-full w-full" iconClass="h-1/4 w-1/4" />
        )}
      </div>
      <span className="flex items-center justify-between p-3 text-sm font-medium">
        {label}
        <span className="grid h-6 w-6 place-items-center rounded-full bg-gold/20 text-gold-600 group-hover:bg-gold group-hover:text-navy"><ArrowRight className="h-3.5 w-3.5" /></span>
      </span>
    </Link>
  );
}

function Hero() {
  const [photo, setPhoto] = useState(true);
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      {photo && (
        <div className="absolute inset-y-0 right-0 w-full lg:w-[72%]">
          <img src={HERO_IMG} alt="" onError={() => setPhoto(false)} className="h-full w-full object-cover object-[50%_18%] max-lg:object-[80%_18%]" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy/95 via-navy/70 to-navy/20 lg:hidden" aria-hidden="true" />
          <div className="absolute inset-0 hidden lg:block" aria-hidden="true" style={{ backgroundImage: 'linear-gradient(to right, #0E1B33 0%, rgba(14,27,51,0.6) 12%, rgba(14,27,51,0) 30%)' }} />
        </div>
      )}
      <div className="wrap relative grid min-h-[26rem] items-center gap-8 py-12 sm:min-h-[30rem] lg:min-h-[34rem] lg:grid-cols-2 lg:py-20">
        <div>
          <p className="mb-3 text-xs font-semibold tracking-widest text-gold">NEW SEASON, NEW YOU</p>
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl xl:text-6xl">
            Fashion That Fits <span className="text-gold">Your Life</span>
          </h1>
          <p className="mt-4 max-w-md text-sm text-white/85 sm:text-base">Discover premium fashion, modern styles and must-have essentials, designed for your everyday moments.</p>
          <Link to="/shop" className="btn-gold mt-7">Shop now <ArrowRight className="h-4 w-4" /></Link>
        </div>
        {!photo && (
          <div className="relative mx-auto hidden h-96 w-full max-w-xl lg:block">
            <div className="absolute right-4 top-2 h-72 w-72 rounded-full bg-gold" aria-hidden />
            <div className="absolute bottom-0 left-2 h-52 w-52 rounded-full bg-forest" aria-hidden />
            <div className="absolute left-[10%] top-[8%] grid h-[62%] w-[42%] -rotate-6 place-items-center rounded-3xl bg-cream text-navy shadow-2xl"><Shirt className="h-1/3 w-1/3" strokeWidth={1.2} /></div>
            <div className="absolute right-[8%] top-[22%] grid h-[56%] w-[40%] rotate-6 place-items-center rounded-3xl bg-white text-navy shadow-2xl"><ShoppingBag className="h-1/3 w-1/3" strokeWidth={1.2} /></div>
            <div className="absolute bottom-[4%] left-[38%] grid h-[26%] w-[26%] place-items-center rounded-2xl bg-navy-700 text-gold shadow-xl ring-1 ring-white/20"><Glasses className="h-1/2 w-1/2" strokeWidth={1.4} /></div>
          </div>
        )}
      </div>
      <div className="relative border-t border-white/10 bg-navy-800/95">
        <ul className="wrap grid grid-cols-2 gap-4 py-4 lg:grid-cols-4">
          {TRUST.map(([Icon, a, b]) => (
            <li key={a} className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold/50 text-gold"><Icon className="h-5 w-5" /></span>
              <span className="text-xs leading-tight"><b className="block text-sm font-semibold">{a}</b><span className="text-white/70">{b}</span></span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [best, setBest] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/products?featured=true&limit=4'), api.get('/products?bestSeller=true&limit=4'), api.get('/reviews/featured'), api.get('/products?limit=48&sort=rating')])
      .then(([f, b, r, a]) => { setFeatured(f.data.products); setBest(b.data.products); setReviews(r.data); setAll(a.data.products); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const tiles = [...featured, ...best].slice(0, 5);
  // Prefer a real uploaded photo (not the demo .svg) as the category picture
  const catProduct = (k) => {
    const items = all.filter((p) => p.category === k && p.image);
    return items.find((p) => !p.image.endsWith('.svg')) || items[0];
  };

  return (
    <>
      <Hero />

      <section className="wrap py-10">
        <SectionHeader title="Shop by category" subtitle="Explore your favorite styles, all in one place." link="View all categories" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">
          {CATS.map(([label, key]) => <CategoryTile key={key} label={label} k={key} product={catProduct(key)} />)}
        </div>
      </section>

      <section className="wrap grid gap-4 pb-10 lg:grid-cols-3">
        <Link to="/shop?category=men" className="block lg:col-span-2">
          <Banner
            src="/images/mens-collection.jpg"
            pos="object-[70%_30%]"
            overlay="from-forest via-forest/75 to-transparent"
            className="bg-forest"
            fallback={<div className="absolute -right-6 bottom-0 grid h-full w-1/2 place-items-center bg-forest-700 text-white/20" aria-hidden style={{ clipPath: 'ellipse(80% 90% at 80% 50%)' }}><Shirt className="h-1/2 w-1/2" strokeWidth={0.8} /></div>}
          >
            <div className="flex min-h-[15rem] flex-col justify-center p-6 text-white sm:p-10">
              <h2 className="text-3xl font-semibold sm:text-4xl">Men&apos;s<br />Collection</h2>
              <p className="mt-2 max-w-xs text-sm text-white/85">Sharp styles. Modern comfort. Made for every occasion.</p>
              <span className="btn-gold mt-5 w-fit !min-h-[40px]">Shop now <ArrowRight className="h-4 w-4" /></span>
            </div>
          </Banner>
        </Link>
        <Link to="/shop?sort=price-asc" className="relative flex min-h-[15rem] flex-col justify-center overflow-hidden rounded-2xl bg-cream-200 p-6 sm:p-8">
          <div className="absolute -bottom-10 -right-10 h-44 w-44 rounded-full bg-gold/70" aria-hidden />
          <p className="relative text-lg font-medium">Up to</p>
          <p className="relative text-5xl font-bold sm:text-6xl">50% OFF</p>
          <p className="relative mt-1 text-sm text-navy/70">On selected items</p>
        </Link>
      </section>

      <section className="wrap pb-10">
        <SectionHeader title="Featured products" subtitle="Handpicked favorites, just for you." />
        <Grid items={featured} loading={loading} />
      </section>

      <section className="wrap pb-10">
        <Banner
          src="/images/generation.jpg"
          pos="object-[70%_40%]"
          overlay="from-cream-200 via-cream-200/85 to-transparent"
          className="bg-cream-200"
          fallback={<div className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-gold/80" aria-hidden />}
        >
          <div className="min-h-[14rem] p-6 sm:p-10">
            <h2 className="max-w-sm text-3xl font-semibold leading-tight sm:text-4xl">Style for every generation</h2>
            <p className="mt-2 max-w-sm text-sm text-navy/75">From everyday basics to standout pieces, we have something for everyone.</p>
            <Link to="/shop" className="btn-navy mt-5">Shop all <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </Banner>
      </section>

      <section className="wrap pb-10">
        <SectionHeader title="Best sellers" subtitle="Customers' top picks, loved by many." />
        <Grid items={best} loading={loading} />
      </section>

      <section className="wrap pb-10">
        <Banner
          src="/images/sale.jpg"
          pos="object-[70%_30%]"
          overlay="from-forest via-forest/80 to-transparent"
          className="bg-forest"
          fallback={<div className="absolute -right-10 top-0 h-full w-1/2 bg-gold/90 sm:w-1/3" aria-hidden style={{ clipPath: 'ellipse(70% 100% at 100% 50%)' }} />}
        >
          <div className="min-h-[14rem] p-6 text-white sm:p-10">
            <p className="text-xs text-white/75">Limited time offer</p>
            <h2 className="mt-1 text-3xl font-semibold sm:text-5xl">Save up to<br /><span className="font-bold">70% OFF</span></h2>
            <p className="mt-2 text-sm text-white/85">On your favorite styles</p>
            <Link to="/shop?sort=price-asc" className="btn-gold mt-5 !min-h-[40px]">Shop now <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </Banner>
      </section>

      <section className="wrap pb-10">
        <SectionHeader title="Customer reviews" subtitle="Real people. Real stories." link={null} />
        <div className="grid gap-4 md:grid-cols-3">
          {reviews.map((r) => (
            <figure key={r._id} className="card p-5">
              <figcaption className="mb-3 flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-gold font-semibold">{r.name[0]}</span>
                <span className="text-sm"><b className="block">{r.name}</b><span className="text-xs text-navy/60">Verified buyer</span></span>
              </figcaption>
              <blockquote className="text-sm text-navy/80">&ldquo;{r.comment}&rdquo;</blockquote>
              <div className="mt-3"><Stars value={r.rating} size="h-4 w-4" /></div>
            </figure>
          ))}
        </div>
      </section>

      <section className="wrap pb-10">
        <SectionHeader title="Instagram inspiration" subtitle="Follow us @antixorshop" to="/shop" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {tiles.map((p, i) => (
            <Link key={p._id} to={`/product/${p._id}`} className={`overflow-hidden rounded-xl ${i > 3 ? 'hidden sm:block lg:block' : ''}`} aria-label={p.name}>
              <ProductImage product={p} className="aspect-square w-full transition hover:scale-105" />
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap pb-10">
        <Banner
          src="/images/better-style.jpg"
          pos="object-[70%_50%]"
          overlay="from-forest via-forest/80 to-transparent"
          className="bg-forest"
          fallback={<div className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-gold" aria-hidden />}
        >
          <div className="min-h-[14rem] p-6 text-white sm:p-10">
            <h2 className="text-3xl font-semibold sm:text-4xl">Better style,<br />brighter days</h2>
            <p className="mt-2 max-w-xs text-sm text-white/85">Fashion isn&apos;t just what you wear, it&apos;s how you feel.</p>
            <Link to="/shop" className="btn-gold mt-5 !min-h-[40px]">Shop now <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </Banner>
      </section>

      <section className="border-y border-navy/10 bg-white py-8">
        <ul className="wrap flex flex-wrap items-center justify-around gap-x-8 gap-y-4 text-xl font-bold tracking-wide text-navy/40 sm:text-2xl">
          {BRANDS.map((b) => <li key={b}>{b}</li>)}
        </ul>
      </section>
      <Newsletter />
    </>
  );
}