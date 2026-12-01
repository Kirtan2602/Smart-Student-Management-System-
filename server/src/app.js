import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import routes from './routes/index.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json({ limit: '10kb' }));

app.use(cookieParser());

// Home
app.get('/', (req, res) => {
  res.send('Smart Student Management System API is running');
});

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

export default app;