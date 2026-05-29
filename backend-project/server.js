import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import './seed.js';
import apiRoutes from './routes/api.js';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename); // keep for compatibility

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 5001;

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(cors({
    origin: (origin, callback) => {
      // Allow requests from localhost on any port
      if (!origin || origin.startsWith('http://localhost:')) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true
  }));

  app.use('/api', apiRoutes);

  app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
  });

  app.listen(PORT, () => {
    console.log(`[EPMS Backend] Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);

