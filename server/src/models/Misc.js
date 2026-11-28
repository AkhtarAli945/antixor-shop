import mongoose from 'mongoose';

export const Subscriber = mongoose.model(
  'Subscriber',
  new mongoose.Schema({ email: { type: String, required: true, unique: true, lowercase: true, trim: true } }, { timestamps: true })
);

export const Message = mongoose.model(
  'Message',
  new mongoose.Schema(
    { name: String, email: String, subject: String, message: String },
    { timestamps: true }
  )
);
