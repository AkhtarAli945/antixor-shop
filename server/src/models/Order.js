import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        name: String,
        image: String,
        category: String,
        price: Number,
        qty: Number,
        size: String,
      },
    ],
    shipping: {
      fullName: String,
      phone: String,
      address: String,
      city: String,
      postalCode: String,
    },
    paymentMethod: { type: String, enum: ['cod', 'card'], default: 'cod' },
    subtotal: Number,
    shippingFee: Number,
    total: Number,
    status: { type: String, enum: ['processing', 'shipped', 'delivered', 'cancelled'], default: 'processing' },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
