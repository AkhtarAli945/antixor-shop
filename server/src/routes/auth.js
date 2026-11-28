import { Router } from 'express';
import User from '../models/User.js';
import { protect, signToken } from '../middleware/auth.js';

const router = Router();
const emailOk = (e) => /^\S+@\S+\.\S+$/.test(e || '');
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

// Sign up: creates the account but does NOT log in. The frontend sends the user to the sign-in page.
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name?.trim()) return res.status(400).json({ message: 'Please enter your name' });
  if (!emailOk(email)) return res.status(400).json({ message: 'Please enter a valid email' });
  if (!password || password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
  if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ message: 'An account with this email already exists. Please sign in.' });
  const user = await User.create({ name, email, password });
  res.status(201).json({ message: 'Account created. Please sign in.', user: publicUser(user) });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!emailOk(email) || !password) return res.status(400).json({ message: 'Enter your email and password' });
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) return res.status(401).json({ message: 'Incorrect email or password' });
  res.json({ token: signToken(user._id), user: publicUser(user) });
});

router.get('/me', protect, (req, res) => res.json({ user: publicUser(req.user) }));

export default router;
