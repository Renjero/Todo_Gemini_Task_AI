import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';




const PORT = process.env.PORT || 5001;





try {
  if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY is missing');
  await connectDB();
  app.listen(PORT, () => console.log(`[server] running at http://localhost:${PORT}`));
} catch (error) {
  console.error('[startup]', error.message);
  process.exit(1);
}
