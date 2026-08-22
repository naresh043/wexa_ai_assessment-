import cors from 'cors';
import express from 'express';
import 'dotenv/config';
import authRoutes from './routes/authRoutes.js';
import careerRoutes from './routes/careerRoutes.js';
import { verifyDatabaseConnection } from './config/database.js';

const app = express();
const port = process.env.PORT || 5000;

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'https://wexaassessment.netlify.app',
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

app.use(express.json());

app.get('/api/health', async (_request, response) => {
  try {
    await verifyDatabaseConnection();

    response.json({
      status: 'ok',
      database: 'connected',
    });
  } catch (error) {
    response.status(503).json({
      status: 'unavailable',
      database: 'disconnected',
      message: error.message,
    });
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

app.listen(port, '0.0.0.0', () => {
  console.log(`API ready on port ${port}`);
});