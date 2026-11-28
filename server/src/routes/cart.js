import { Router } from 'express';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

const load = async (userId) => {
  const cart = (await Cart.findOne({ user: userId }).populate('items.product')) || (await Cart.create({ user: userId, items: [] }));
  cart.items = cart.items.filter((i) => i.product); // drop items whose product was deleted
  return cart;
};

router.get('/', async (req, res) => res.json(await load(req.user._id)));

router.post('/', async (req, res) => {
  const { productId, qty = 1, size = '' } = req.body;
  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  const cart = await load(req.user._id);
  const existing = cart.items.find((i) => i.product._id.equals(product._id) && i.size === size);
  if (existing) existing.qty = Math.min(existing.qty + Number(qty), 10);
  else cart.items.push({ product: product._id, qty: Math.min(Number(qty) || 1, 10), size });
  await cart.save();
  res.json(await load(req.user._id));
});

router.put('/:itemId', async (req, res) => {
  const cart = await load(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) return res.status(404).json({ message: 'Item not in cart' });
  item.qty = Math.min(Math.max(Number(req.body.qty) || 1, 1), 10);
  await cart.save();
  res.json(await load(req.user._id));
});

router.delete('/:itemId', async (req, res) => {
  const cart = await load(req.user._id);
  cart.items = cart.items.filter((i) => String(i._id) !== req.params.itemId);
  await cart.save();
  res.json(await load(req.user._id));
});

router.delete('/', async (req, res) => {
  const cart = await load(req.user._id);
  cart.items = [];
  await cart.save();
  res.json(cart);
});

export default router;
