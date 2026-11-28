import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: { type: String, required: true, enum: ['women', 'men', 'kids', 'accessories', 'footwear'] },
    price: { type: Number, required: true, min: 0 },
    oldPrice: { type: Number, default: 0 },
    badge: { type: String, default: '' },
    image: { type: String, default: '' }, // put a real image URL here (Cloudinary, Unsplash, etc.)
    sizes: { type: [String], default: [] },
    colors: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    stock: { type: Number, default: 50 },
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    featured: { type: Boolean, default: false },
    bestSeller: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);
