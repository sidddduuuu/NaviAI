import express from 'express';
import cors from 'cors';
import portsRouter from './routes/ports';
import routeRouter from './routes/route';
import weatherRouter from './routes/weather';
import stormsRouter from './routes/storms';
import { getPortCount } from './services/portService';

const app = express();
const PORT = parseInt(process.env.PORT || '3001', 10);

app.use(cors());
app.use(express.json());

// API routes
app.use('/api/ports', portsRouter);
app.use('/api/route', routeRouter);
app.use('/api/weather', weatherRouter);
app.use('/api/storms', stormsRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', ports: getPortCount() });
});

app.listen(PORT, () => {
  console.log(`NaviAI server running on http://localhost:${PORT}`);
  console.log(`Loaded ${getPortCount()} ports`);
});
