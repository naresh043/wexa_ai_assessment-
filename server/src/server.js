import cors from 'cors';
import express from 'express';
import 'dotenv/config';
import authRoutes from './routes/authRoutes.js';
import careerRoutes from './routes/careerRoutes.js';
import { verifyDatabaseConnection } from './config/database.js';

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' || 'https://wexa-assessment-api.onrender.com'}));
app.use(express.json());

app.get('/api/health', async (_request, response) => {
  try {
    await verifyDatabaseConnection();
    response.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    response.status(503).json({ status: 'unavailable', database: 'disconnected', message: error.message });
  }
});

app.use('/api', careerRoutes);
app.use('/api/auth', authRoutes);

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(error.statusCode || 500).json({
    message: error.message || 'Something went wrong. Please try again.',
  });
});

app.listen(port, () => console.log(`API ready at http://localhost:${port}`));
