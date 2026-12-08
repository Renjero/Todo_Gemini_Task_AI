import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import taskRoutes from './routes/taskRoutes.js';
import agentRoutes from './routes/agentRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true }));
app.use(express.json({ limit: '20kb' }));
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));



app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Gemini CRUD Agent API is running 🚀"
  });
});

app.use('/api/agent', rateLimit({ windowMs: 60 * 1000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false }));
app.get('/api/health', (req, res) => res.json({ success: true, message: 'API is running.' }));
app.use('/api/tasks', taskRoutes);
app.use('/api/agent', agentRoutes);
app.use(notFound);
app.use(errorHandler);
export default app;
