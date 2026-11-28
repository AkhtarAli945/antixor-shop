import { Router } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import { adminOnly, protect } from '../middleware/auth.js';

const here = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_DIR = path.join(here, '../../uploads');

const router = Router();
router.use(protect, adminOnly);

const STATUSES = ['processing', 'shipped', 'delivered', 'cancelled'];
const list = (v) => (Array.isArray(v) ? v : String(v || '').split(',')).map((s) => String(s).trim()).filter(Boolean);

function cleanProduct(b) {
  const price = Number(b.price);
  if (!b.name?.trim()) throw Object.assign(new Error('Product name is required'), { status: 400 });
  if (!Number.isFinite(price) || price < 0) throw Object.assign(new Error('Enter a valid price'), { status: 400 });
  return {
    name: b.name.trim(),
    description: b.description || '',
    category: b.category,
    price,
    oldPrice: Number(b.oldPrice) > 0 ? Number(b.oldPrice) : 0,
    badge: b.badge || '',
    image: b.image || '',
    sizes: list(b.sizes),
    colors: list(b.colors),
    tags: list(b.tags).map((t) => t.toLowerCase()),
    stock: Math.max(0, Math.floor(Number(b.stock) || 0)),
    featured: Boolean(b.featured),
    bestSeller: Boolean(b.bestSeller),
  };
}

// ---------- Dashboard ----------
router.get('/stats', async (_req, res) => {
  const since = new Date();
  since.setDate(since.getDate() - 6);
  since.setHours(0, 0, 0, 0);

  const [orders, products, customers, recent, lowStock, byStatus, sales, lastWeek] = await Promise.all([
    Order.countDocuments(),
    Product.countDocuments(),
    User.countDocuments({ role: 'user' }),
    Order.find().sort({ createdAt: -1 }).limit(6).populate('user', 'name email'),
    Product.find({ stock: { $lte: 5 } }).sort({ stock: 1 }).limit(6).select('name stock image category'),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Order.aggregate([{ $match: { status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
    Order.find({ createdAt: { $gte: since }, status: { $ne: 'cancelled' } }).select('total createdAt'),
  ]);

  const key = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    const total = lastWeek.filter((o) => key(o.createdAt) === key(d)).reduce((s, o) => s + o.total, 0);
    return { label: d.toLocaleDateString('en-US', { weekday: 'short' }), total };
  });
  const status = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  byStatus.forEach((s) => (status[s._id] = s.count));

  res.json({ totalSales: sales[0]?.total || 0, orders, products, customers, status, last7, recent, lowStock });
});

// ---------- Products ----------
router.get('/products', async (req, res) => {
  const f = {};
  if (req.query.q?.trim()) f.name = new RegExp(req.query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  res.json(await Product.find(f).sort({ createdAt: -1 }).limit(300));
});

router.post('/products', async (req, res) => {
  res.status(201).json(await Product.create(cleanProduct(req.body)));
});

router.put('/products/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
  const p = await Product.findByIdAndUpdate(req.params.id, cleanProduct(req.body), { new: true, runValidators: true });
  if (!p) return res.status(404).json({ message: 'Product not found' });
  res.json(p);
});

router.delete('/products/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
  const p = await Product.findByIdAndDelete(req.params.id);
  if (!p) return res.status(404).json({ message: 'Product not found' });
  res.json({ ok: true });
});

// ---------- Image upload (Cloudinary, or local disk when Cloudinary is not configured) ----------
router.post('/upload', async (req, res) => {
  const match = /^data:image\/(png|jpe?g|webp);base64,(.+)$/.exec(req.body.image || '');
  if (!match) return res.status(400).json({ message: 'Please choose a PNG, JPG or WebP image' });
  const buf = Buffer.from(match[2], 'base64');
  if (buf.length > 6 * 1024 * 1024) return res.status(413).json({ message: 'Image is too large (max 6 MB)' });

  const { CLOUDINARY_CLOUD_NAME: cloud_name, CLOUDINARY_API_KEY: api_key, CLOUDINARY_API_SECRET: api_secret } = process.env;
  if (cloud_name && api_key && api_secret) {
    cloudinary.config({ cloud_name, api_key, api_secret, secure: true });
    const r = await cloudinary.uploader.upload(req.body.image, { folder: 'antixor', resource_type: 'image' });
    return res.json({ url: r.secure_url, storage: 'cloudinary' });
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const ext = match[1] === 'png' ? 'png' : match[1] === 'webp' ? 'webp' : 'jpg';
  const name = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), buf);
  const base = process.env.PUBLIC_API_URL || `${req.protocol}://${req.get('host')}`;
  res.json({ url: `${base}/uploads/${name}`, storage: 'local' });
});

// ---------- Orders ----------
router.get('/orders', async (req, res) => {
  const f = STATUSES.includes(req.query.status) ? { status: req.query.status } : {};
  res.json(await Order.find(f).sort({ createdAt: -1 }).limit(200).populate('user', 'name email'));
});

router.put('/orders/:id/status', async (req, res) => {
  const { status } = req.body;
  if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status' });
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  // keep stock in sync when an order is cancelled or restored
  const was = order.status;
  if (status === 'cancelled' && was !== 'cancelled') await Promise.all(order.items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty } })));
  if (was === 'cancelled' && status !== 'cancelled') await Promise.all(order.items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: -i.qty } })));

  order.status = status;
  await order.save();
  res.json(await order.populate('user', 'name email'));
});

export default router;
