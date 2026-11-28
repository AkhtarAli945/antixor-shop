import { Router } from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';

const router = Router();
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SORTS = { 'price-asc': { price: 1 }, 'price-desc': { price: -1 }, rating: { rating: -1 }, newest: { createdAt: -1 } };

router.get('/', async (req, res) => {
  const { q, category, minPrice, maxPrice, sort, featured, bestSeller, ids } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 12, 48);
  const f = {};
  if (category && category !== 'all') f.category = category;
  if (featured === 'true') f.featured = true;
  if (bestSeller === 'true') f.bestSeller = true;
  if (ids) f._id = { $in: ids.split(',').filter((i) => mongoose.isValidObjectId(i)) };
  if (minPrice || maxPrice) {
    f.price = {};
    if (minPrice) f.price.$gte = Number(minPrice);
    if (maxPrice) f.price.$lte = Number(maxPrice);
  }
  if (q?.trim()) {
    const rx = new RegExp(esc(q.trim()), 'i');
    f.$or = [{ name: rx }, { description: rx }, { tags: rx }, { category: rx }];
  }
  const total = await Product.countDocuments(f);
  const products = await Product.find(f)
    .sort(SORTS[sort] || { featured: -1, createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
  res.json({ products, total, page, pages: Math.max(Math.ceil(total / limit), 1) });
});

router.get('/:id', async (req, res) => {
  const product = mongoose.isValidObjectId(req.params.id) && (await Product.findById(req.params.id));
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

router.get('/:id/related', async (req, res) => {
  const product = mongoose.isValidObjectId(req.params.id) && (await Product.findById(req.params.id));
  if (!product) return res.json([]);
  res.json(await Product.find({ category: product.category, _id: { $ne: product._id } }).limit(4));
});

export default router;
