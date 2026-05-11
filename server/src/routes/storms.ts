import { Router, Request, Response } from 'express';
import { getActiveStorms } from '../services/stormService';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    const storms = await getActiveStorms();
    res.json({ storms, lastUpdated: new Date().toISOString() });
  } catch (err: any) {
    console.error('Storm API error:', err.message);
    res.status(500).json({ error: 'Failed to fetch storm data' });
  }
});

export default router;
