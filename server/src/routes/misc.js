import { Router } from 'express';
import { Subscriber, Message } from '../models/Misc.js';

const router = Router();
const emailOk = (e) => /^\S+@\S+\.\S+$/.test(e || '');

router.post('/newsletter', async (req, res) => {
  if (!emailOk(req.body.email)) return res.status(400).json({ message: 'Please enter a valid email' });
  const email = req.body.email.toLowerCase();
  await Subscriber.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true });
  res.status(201).json({ message: 'Subscribed. Welcome to Antixor!' });
});

router.post('/contact', async (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name?.trim() || !emailOk(email) || !message?.trim()) return res.status(400).json({ message: 'Please fill in your name, email and message' });
  await Message.create({ name, email, subject, message });
  res.status(201).json({ message: 'Message sent. We will reply within 24 hours.' });
});

export default router;
