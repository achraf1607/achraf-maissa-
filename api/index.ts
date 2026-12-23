import express from 'express';
import cors from 'cors';
import { initDatabase } from '../server/db.js';
import { apiRouter } from '../server/routes.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

let dbInitPromise: Promise<void> | null = null;

app.use(async (_req, _res, next) => {
  try {
    if (!dbInitPromise) {
      dbInitPromise = initDatabase();
    }
    await dbInitPromise;
    next();
  } catch (err) {
    dbInitPromise = null;
    next(err);
  }
});

app.use('/api', apiRouter);

export default app;
