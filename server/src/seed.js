import 'dotenv/config';
import { connectDB } from './config/db.js';
import Product from './models/Product.js';
import Review from './models/Review.js';
import User from './models/User.js';
import Order from './models/Order.js';

const slug = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const SIZES = { women: ['XS', 'S', 'M', 'L', 'XL'], men: ['S', 'M', 'L', 'XL', 'XXL'], kids: ['4Y', '6Y', '8Y', '10Y', '12Y'], footwear: ['38', '39', '40', '41', '42', '43'], accessories: [] };
const COLORS = ['Black', 'Navy', 'Beige', 'Olive', 'White'];

// [name, category, price, oldPrice, badge, rating, reviews, tags, featured, bestSeller, description]
const RAW = [
  ['Classic Denim Jacket', 'men', 89, 111, '-20%', 4.5, 124, 'jacket denim outerwear casual', 1, 0, 'A timeless washed denim jacket with a structured fit and soft inner stitching.'],
  ['Floral Summer Dress', 'women', 69, 81, '-15%', 4.8, 98, 'dress floral summer party', 1, 0, 'Light, flowing dress with a floral print, perfect for warm days and evening outings.'],
  ['Leather Handbag', 'accessories', 119, 137, '-13%', 4.7, 76, 'bag handbag leather tote', 1, 0, 'Handcrafted faux leather handbag with an inner pocket and gold hardware.'],
  ['White Sneakers', 'footwear', 88, 0, '', 4.6, 132, 'sneakers shoes white casual', 1, 0, 'Clean low-top sneakers with cushioned insoles for all-day comfort.'],
  ['Casual Hoodie', 'men', 49, 0, 'Best Seller', 4.7, 210, 'hoodie casual winter streetwear', 0, 1, 'Heavyweight cotton-blend hoodie with a kangaroo pocket.'],
  ['Everyday Backpack', 'accessories', 79, 88, '-10%', 4.6, 145, 'backpack bag travel school laptop', 0, 1, 'Water-resistant backpack with a padded laptop sleeve and organizer pockets.'],
  ['Classic Sunglasses', 'accessories', 58, 68, '-15%', 4.8, 98, 'sunglasses shades summer', 0, 1, 'UV400 sunglasses with a lightweight frame and scratch-resistant lenses.'],
  ['Kids Graphic T-Shirt', 'kids', 29, 36, '-20%', 4.4, 87, 'tshirt kids tee boys', 0, 1, 'Soft cotton tee with a playful print. Gentle on young skin.'],
  ['Tailored Cream Blazer', 'women', 129, 0, 'New', 4.9, 64, 'blazer formal office cream jacket', 1, 0, 'Relaxed tailored blazer in a warm cream tone. Pairs with trousers or jeans.'],
  ['Slim Fit Chinos', 'men', 54, 0, '', 4.4, 71, 'chinos trousers pants formal casual', 0, 0, 'Stretch-cotton chinos with a tapered leg.'],
  ['Linen Button-Up Shirt', 'men', 44, 52, '-15%', 4.5, 58, 'shirt linen summer formal', 0, 0, 'Breathable linen shirt that stays cool in hot weather.'],
  ['Navy Bomber Jacket', 'men', 99, 0, 'New', 4.6, 39, 'jacket bomber navy outerwear winter', 0, 0, 'Lightweight bomber with ribbed cuffs and a zip front.'],
  ['High-Waist Mom Jeans', 'women', 59, 0, '', 4.5, 112, 'jeans denim mom casual', 0, 0, 'Vintage-style high-waist jeans with a relaxed leg.'],
  ['Pleated Midi Skirt', 'women', 46, 55, '-15%', 4.4, 47, 'skirt midi pleated party', 0, 0, 'Flowing pleated midi skirt with an elastic waistband.'],
  ['Cozy Knit Sweater', 'women', 52, 0, '', 4.7, 83, 'sweater knit winter wool', 0, 0, 'Chunky knit sweater in a soft wool blend.'],
  ['Kids Denim Overalls', 'kids', 38, 0, 'New', 4.6, 52, 'overalls denim kids girls dungarees', 0, 0, 'Durable denim overalls with adjustable straps.'],
  ['Kids Rain Jacket', 'kids', 34, 42, '-20%', 4.3, 44, 'jacket rain kids waterproof', 0, 0, 'Waterproof hooded jacket in a bright colour.'],
  ['Kids Canvas Sneakers', 'footwear', 32, 0, '', 4.5, 61, 'sneakers kids shoes canvas', 0, 0, 'Easy slip-on canvas sneakers for active kids.'],
  ['Running Trainers', 'footwear', 94, 110, '-15%', 4.7, 149, 'running shoes trainers sports gym', 0, 0, 'Breathable mesh trainers with responsive foam cushioning.'],
  ['Leather Chelsea Boots', 'footwear', 135, 0, '', 4.8, 73, 'boots leather chelsea formal winter', 0, 0, 'Polished faux leather Chelsea boots with elastic side panels.'],
  ['Strappy Block Heels', 'footwear', 72, 0, 'New', 4.3, 36, 'heels sandals party women shoes', 0, 0, 'Comfortable block heels with an ankle strap.'],
  ['Wide-Brim Straw Hat', 'accessories', 28, 0, '', 4.5, 68, 'hat straw summer beach sun', 0, 0, 'Packable straw hat that shades you in style.'],
  ['Minimal Leather Watch', 'accessories', 85, 99, '-15%', 4.8, 91, 'watch leather minimal', 0, 0, 'Slim analog watch with a genuine-feel leather strap.'],
  ['Wool Blend Scarf', 'accessories', 24, 0, '', 4.4, 33, 'scarf wool winter warm', 0, 0, 'Soft scarf with a subtle check pattern.'],
];

await connectDB();
await Promise.all([Product.deleteMany({}), Review.deleteMany({})]);

const products = await Product.insertMany(
  RAW.map(([name, category, price, oldPrice, badge, rating, numReviews, tags, featured, bestSeller, description], i) => ({
    name, category, price, oldPrice, badge, rating, numReviews, description,
    tags: tags.split(' '),
    sizes: SIZES[category],
    colors: COLORS.slice(0, 3 + (i % 3)),
    featured: Boolean(featured),
    bestSeller: Boolean(bestSeller),
    stock: 40 + ((i * 7) % 40),
    image: `/products/${slug(name)}.svg`, // demo illustration. Replace with real photos from the Admin panel
  }))
);

const pick = (n) => products.find((p) => p.name === n)._id;
await Review.insertMany([
  { product: pick('Casual Hoodie'), name: 'Sarah Johnson', rating: 5, comment: 'Amazing quality and fast shipping! This is my go-to shop now!' },
  { product: pick('Classic Denim Jacket'), name: 'Michael Brown', rating: 5, comment: 'Great selection and easy return process. Highly recommend!' },
  { product: pick('Floral Summer Dress'), name: 'Emily Carter', rating: 5, comment: 'Stylish, affordable and excellent customer service.' },
  { product: pick('White Sneakers'), name: 'Daniel Ruiz', rating: 4, comment: 'Very comfortable. Runs half a size small, so size up.' },
  { product: pick('Casual Hoodie'), name: 'Ayesha Khan', rating: 4, comment: 'Warm and soft. The colour matches the photos.' },
]);

let demo = await User.findOne({ email: 'demo@antixor.com' });
if (!demo) demo = await User.create({ name: 'Demo User', email: 'demo@antixor.com', password: 'Demo@1234' });

const adminEmail = (process.env.ADMIN_EMAIL || 'admin@antixor.com').toLowerCase();
let admin = await User.findOne({ email: adminEmail });
if (!admin) admin = await User.create({ name: 'Store Owner', email: adminEmail, password: process.env.ADMIN_PASSWORD || 'Admin@1234', role: 'admin' });
else if (admin.role !== 'admin') await User.updateOne({ _id: admin._id }, { role: 'admin' });

// A few demo orders so the admin dashboard is not empty
await Order.deleteMany({ user: demo._id });
const plan = [
  [0, ['Casual Hoodie', 'White Sneakers'], 'delivered'], [1, ['Floral Summer Dress'], 'delivered'], [1, ['Everyday Backpack', 'Classic Sunglasses'], 'shipped'],
  [2, ['Classic Denim Jacket'], 'shipped'], [3, ['Leather Handbag'], 'processing'], [4, ['Running Trainers', 'Kids Graphic T-Shirt'], 'processing'],
  [5, ['Tailored Cream Blazer'], 'delivered'], [6, ['Minimal Leather Watch', 'Wool Blend Scarf'], 'cancelled'],
];
for (const [daysAgo, names, status] of plan) {
  const items = names.map((n) => products.find((p) => p.name === n)).map((p) => ({ product: p._id, name: p.name, image: p.image, category: p.category, price: p.price, qty: 1, size: p.sizes[0] || '' }));
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shippingFee = subtotal >= 50 ? 0 : 5;
  const at = new Date(Date.now() - daysAgo * 864e5 - Math.random() * 6e6);
  await Order.collection.insertOne({
    user: demo._id, items, shipping: { fullName: 'Demo Customer', phone: '0300 0000000', address: 'House 1, Street 2', city: 'Karachi', postalCode: '75000' },
    paymentMethod: 'cod', subtotal, shippingFee, total: subtotal + shippingFee, status, createdAt: at, updatedAt: at,
  });
}

console.log(`Seeded ${products.length} products and ${plan.length} demo orders.`);
console.log('Customer login: demo@antixor.com / Demo@1234');
console.log(`Admin login:    ${adminEmail} / ${process.env.ADMIN_PASSWORD || 'Admin@1234'}  (open /admin after signing in)`);
process.exit(0);
