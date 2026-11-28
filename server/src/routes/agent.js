import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { optionalAuth } from '../middleware/auth.js';
import { runAgent } from '../agent/agent.js';

const router = Router();
router.use(rateLimit({ windowMs: 60_000, limit: 25, message: { message: 'Too many messages. Please wait a minute.' } }));

router.post('/chat', optionalAuth, async (req, res) => {
  const messages = Array.isArray(req.body.messages) ? req.body.messages : [];
  if (!messages.length) return res.status(400).json({ message: 'Send at least one message' });
  res.json(await runAgent(messages, req.user));
});

export default router;
