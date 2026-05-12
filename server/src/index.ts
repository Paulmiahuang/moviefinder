import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { config } from './config.js';
import { initDb } from './db/pool.js';
import { authRouter } from './routes/auth.routes.js';
import { searchRouter } from './routes/search.routes.js';
import { movieRouter } from './routes/movie.routes.js';
import { personRouter } from './routes/person.routes.js';
import { favoritesRouter } from './routes/favorites.routes.js';
import { historyRouter } from './routes/history.routes.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRouter);
app.use('/api/search', searchRouter);
app.use('/api/movies', movieRouter);
app.use('/api/persons', personRouter);
app.use('/api/favorites', favoritesRouter);
app.use('/api/history', historyRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

async function start() {
  await initDb();
  console.log('Database initialized');
  app.listen(config.port, () => {
    console.log(`Server running on http://localhost:${config.port}`);
  });
}

start();
