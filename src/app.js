
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';

import taskRoutes from './routes/taskRoutes.js';
import agentRoutes from './routes/agentRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { connectDB } from './config/db.js';

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true }));
app.use(express.json({ limit: '20kb' }));

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Connect MongoDB before API requests
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// API routes
app.use('/api/agent', rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false
}));

app.get('/api/health', (req, res) =>
  res.json({ success: true, message: 'API is running.' })
);

app.use('/api/tasks', taskRoutes);
app.use('/api/agent', agentRoutes);

// Serve React frontend
app.use(express.static(path.join(__dirname, '../public')));

app.get('/{*splat}', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();

  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.use(notFound);
app.use(errorHandler);

export default app;
