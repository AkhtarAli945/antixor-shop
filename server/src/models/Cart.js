import mongoose from 'mongoose';

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        qty: { type: Number, default: 1, min: 1 },
        size: { type: String, default: '' },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Cart', cartSchema);
