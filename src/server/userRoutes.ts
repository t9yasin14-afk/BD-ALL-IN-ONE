import { Router } from 'express';
import { AuthRequest, requireAuth } from '../middleware/auth.ts';

export const userRouter = Router();

userRouter.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    res.json({
      profile: req.authUser!,
    });
  } catch (error) {
    console.error('Failed to fetch /api/me:', error);
    res.status(500).json({ error: 'Failed to load profile' });
  }
});
