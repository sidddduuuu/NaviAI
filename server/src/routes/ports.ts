import { Router, Request, Response } from 'express';
import { searchPorts, getPortCount } from '../services/portService';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const q = (req.query.q as string) || '';
  const limit = parseInt(req.query.limit as string) || 20;
  const ports = searchPorts(q, limit);
  res.json({ ports, total: getPortCount() });
});

export default router;
