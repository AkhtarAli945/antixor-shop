import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Review from '../models/Review.js';
import Cart from '../models/Cart.js';

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const CATEGORIES = ['women', 'men', 'kids', 'accessories', 'footwear'];
const STOP = new Set(['a', 'an', 'the', 'for', 'and', 'or', 'me', 'i', 'want', 'need', 'show', 'some', 'with', 'under', 'below', 'of', 'to', 'in', 'on', 'my', 'please']);

// Small shape sent to the LLM (saves tokens) and to the chat UI (product cards)
export const brief = (p) => ({
  id: String(p._id),
  name: p.name,
  category: p.category,
  price: p.price,
  oldPrice: p.oldPrice || undefined,
  rating: p.rating,
  sizes: p.sizes,
  inStock: p.stock > 0,
});

// ---- Tool definitions (OpenAI / Groq function-calling format) ----
export const TOOL_DEFS = {
  search_products: {
    type: 'function',
    function: {
      name: 'search_products',
      description: 'Search the store catalog. Use for any request to find, browse or compare products.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Keywords such as "denim jacket" or "sunglasses". Can be empty to browse a category.' },
          category: { type: 'string', enum: CATEGORIES },
          max_price: { type: 'number' },
          min_price: { type: 'number' },
          limit: { type: 'integer', description: 'Max results, default 4, max 6' },
        },
      },
    },
  },
  get_product: {
    type: 'function',
    function: {
      name: 'get_product',
      description: 'Get full details of one product by id.',
      parameters: { type: 'object', properties: { product_id: { type: 'string' } }, required: ['product_id'] },
    },
  },
  recommend_outfit: {
    type: 'function',
    function: {
      name: 'recommend_outfit',
      description: 'Given a product id, return matching items (footwear, accessories, other pieces) to complete an outfit.',
      parameters: { type: 'object', properties: { product_id: { type: 'string' } }, required: ['product_id'] },
    },
  },
  summarize_reviews: {
    type: 'function',
    function: {
      name: 'summarize_reviews',
      description: 'Fetch customer reviews of a product so you can summarize what buyers say.',
      parameters: { type: 'object', properties: { product_id: { type: 'string' } }, required: ['product_id'] },
    },
  },
  add_to_cart: {
    type: 'function',
    function: {
      name: 'add_to_cart',
      description: 'Add a product to the signed-in customer cart. Only call after the customer clearly asks to add it.',
      parameters: {
        type: 'object',
        properties: { product_id: { type: 'string' }, quantity: { type: 'integer' }, size: { type: 'string' } },
        required: ['product_id'],
      },
    },
  },
  get_order_status: {
    type: 'function',
    function: {
      name: 'get_order_status',
      description: 'Look up the signed-in customer recent orders and their status. Optionally pass an order id (or its last 6 characters).',
      parameters: { type: 'object', properties: { order_id: { type: 'string' } } },
    },
  },
};

// ---- Tool implementations. ctx = { user, collected: Map, flags: {} } ----
const remember = (ctx, products) => products.forEach((p) => ctx.collected.set(String(p._id), p));

export const TOOL_RUN = {
  async search_products({ query = '', category, max_price, min_price, limit = 4 }, ctx) {
    const f = {};
    if (CATEGORIES.includes(category)) f.category = category;
    if (max_price || min_price) {
      f.price = {};
      if (min_price) f.price.$gte = Number(min_price);
      if (max_price) f.price.$lte = Number(max_price);
    }
    const words = query.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w));
    if (words.length) {
      f.$or = words.flatMap((w) => {
        const rx = new RegExp(esc(w), 'i');
        return [{ name: rx }, { tags: rx }, { description: rx }, { category: rx }];
      });
    }
    let found = await Product.find(f).limit(40);
    const score = (p) => words.reduce((s, w) => s + (new RegExp(esc(w), 'i').test(`${p.name} ${p.tags.join(' ')} ${p.category}`) ? 1 : 0), 0);
    found = found.sort((a, b) => score(b) - score(a) || b.rating - a.rating).slice(0, Math.min(limit, 6));
    remember(ctx, found);
    return found.length ? { products: found.map(brief) } : { products: [], note: 'No matching products. Try broader keywords.' };
  },

  async get_product({ product_id }, ctx) {
    if (!mongoose.isValidObjectId(product_id)) return { error: 'Invalid product id' };
    const p = await Product.findById(product_id);
    if (!p) return { error: 'Product not found' };
    remember(ctx, [p]);
    return { ...brief(p), description: p.description, colors: p.colors, stock: p.stock };
  },

  async recommend_outfit({ product_id }, ctx) {
    if (!mongoose.isValidObjectId(product_id)) return { error: 'Invalid product id' };
    const base = await Product.findById(product_id);
    if (!base) return { error: 'Product not found' };
    const wants = base.category === 'footwear' ? ['men', 'women', 'accessories'] : base.category === 'accessories' ? ['footwear', 'men', 'women'] : ['footwear', 'accessories', base.category];
    const picks = [];
    for (const cat of wants) {
      const p = await Product.findOne({ category: cat, _id: { $ne: base._id, $nin: picks.map((x) => x._id) } }).sort({ rating: -1 });
      if (p) picks.push(p);
    }
    remember(ctx, [base, ...picks]);
    return { base: brief(base), matches: picks.map(brief) };
  },

  async summarize_reviews({ product_id }) {
    if (!mongoose.isValidObjectId(product_id)) return { error: 'Invalid product id' };
    const reviews = await Review.find({ product: product_id }).sort({ createdAt: -1 }).limit(12);
    if (!reviews.length) return { note: 'No reviews yet for this product.' };
    return { reviews: reviews.map((r) => ({ rating: r.rating, comment: r.comment })) };
  },

  async add_to_cart({ product_id, quantity = 1, size = '' }, ctx) {
    if (!ctx.user) return { error: 'login_required', note: 'Ask the customer to sign in first, then try again.' };
    if (!mongoose.isValidObjectId(product_id)) return { error: 'Invalid product id' };
    const p = await Product.findById(product_id);
    if (!p) return { error: 'Product not found' };
    if (p.stock < 1) return { error: 'Out of stock' };
    const cart = (await Cart.findOne({ user: ctx.user._id })) || new Cart({ user: ctx.user._id, items: [] });
    const qty = Math.min(Math.max(Number(quantity) || 1, 1), 10);
    const size_ = size || p.sizes[0] || '';
    const line = cart.items.find((i) => i.product.equals(p._id) && i.size === size_);
    if (line) line.qty = Math.min(line.qty + qty, 10);
    else cart.items.push({ product: p._id, qty, size: size_ });
    await cart.save();
    ctx.flags.cartUpdated = true;
    remember(ctx, [p]);
    return { added: p.name, quantity: qty, size: size_ };
  },

  async get_order_status({ order_id }, ctx) {
    if (!ctx.user) return { error: 'login_required', note: 'Ask the customer to sign in to see their orders.' };
    let orders = await Order.find({ user: ctx.user._id }).sort({ createdAt: -1 }).limit(5);
    if (order_id) orders = orders.filter((o) => String(o._id).endsWith(String(order_id).slice(-6)));
    if (!orders.length) return { note: 'No orders found.' };
    return {
      orders: orders.map((o) => ({
        id: String(o._id),
        status: o.status,
        total: o.total,
        placed: o.createdAt.toISOString().slice(0, 10),
        items: o.items.map((i) => `${i.qty} x ${i.name}`),
      })),
    };
  },
};
