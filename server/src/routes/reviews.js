import { Router } from 'express';
import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Product from '../models/Product.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/featured', async (_req, res) => res.json(await Review.find({ rating: { $gte: 4 } }).sort({ createdAt: -1 }).limit(3)));

router.get('/product/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.json([]);
  res.json(await Review.find({ product: req.params.id }).sort({ createdAt: -1 }).limit(30));
});

router.post('/', protect, async (req, res) => {
  const { productId, rating, comment } = req.body;
  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  if (await Review.findOne({ product: productId, user: req.user._id })) return res.status(409).json({ message: 'You already reviewed this product' });
  const review = await Review.create({ product: productId, user: req.user._id, name: req.user.name, rating: Number(rating), comment });
  const all = await Review.find({ product: productId });
  product.numReviews = all.length;
  product.rating = Math.round((all.reduce((s, r) => s + r.rating, 0) / all.length) * 10) / 10;
  await product.save();
  res.status(201).json(review);
});

export default router;
