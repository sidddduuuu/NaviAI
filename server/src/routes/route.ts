import { Router, Request, Response } from 'express';
import { calculateVoyagePlan } from '../services/voyagePlanService';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const { origin, destination, vesselSpeedKnots, vesselFuelTonsPerDay } = req.body;

    if (!origin?.coordinates || !destination?.coordinates) {
      res.status(400).json({ error: 'Origin and destination with coordinates are required' });
      return;
    }

    const result = await calculateVoyagePlan({
      origin,
      destination,
      vesselSpeedKnots,
      vesselFuelTonsPerDay,
    });

    res.json(result);
  } catch (err: any) {
    console.error('Route calculation error:', err);
    res.status(500).json({ error: 'Failed to calculate route: ' + err.message });
  }
});

export default router;
