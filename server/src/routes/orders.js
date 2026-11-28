import { Router } from 'express';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.post('/', async (req, res) => {
  const { shipping = {}, paymentMethod = 'cod' } = req.body;
  for (const k of ['fullName', 'phone', 'address', 'city']) {
    if (!shipping[k]?.trim()) return res.status(400).json({ message: 'Please fill in all shipping details' });
  }
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  const items = (cart?.items || []).filter((i) => i.product);
  if (!items.length) return res.status(400).json({ message: 'Your cart is empty' });

  const orderItems = items.map((i) => ({
    product: i.product._id,
    name: i.product.name,
    image: i.product.image,
    category: i.product.category,
    price: i.product.price,
    qty: i.qty,
    size: i.size,
  }));
  const subtotal = orderItems.reduce((s, i) => s + i.price * i.qty, 0);
  const shippingFee = subtotal >= 50 ? 0 : 5; // free shipping on orders $50+
  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shipping,
    paymentMethod: paymentMethod === 'card' ? 'card' : 'cod',
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
  });
  await Promise.all(orderItems.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: -i.qty } })));
  cart.items = [];
  await cart.save();
  res.status(201).json(order);
});

router.get('/', async (req, res) => res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 })));

router.get('/:id', async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
});

export default router;
