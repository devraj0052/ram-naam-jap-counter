import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ENV } from './config/env.js';
import { getDb } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import syncRoutes from './routes/syncRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.set('trust proxy', 1);

// Initialize database
try {
  getDb();
  console.log(`[Database] SQLite connected at ${ENV.DB_PATH}`);
} catch (err) {
  console.error('[Database] Failed to initialize SQLite:', err);
  process.exit(1);
}

// CORS Configuration supporting configured frontend URLs, Vercel deployments, and mobile/app requests
const configuredOrigins = [
  ENV.FRONTEND_URL,
  ENV.CLIENT_URL,
  process.env.APP_URL || '',
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:8081',
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // 1. Allow requests with no origin (mobile apps, Postman, curl, server-to-server)
    if (!origin) {
      return callback(null, true);
    }

    // 2. Allow if wildcard or development
    if (ENV.FRONTEND_URL === '*' || ENV.NODE_ENV === 'development') {
      return callback(null, true);
    }

    // 3. Exact configured origins (Vercel production URL, CLIENT_URL, etc.)
    if (configuredOrigins.includes(origin)) {
      return callback(null, true);
    }

    // 4. Any Vercel deployment preview or production domain (*.vercel.app)
    if (/^https:\/\/([a-z0-9-]+\.)*vercel\.app$/i.test(origin)) {
      return callback(null, true);
    }

    // 5. Render web service preview / custom domains (*.onrender.com)
    if (/^https:\/\/([a-z0-9-]+\.)*onrender\.com$/i.test(origin)) {
      return callback(null, true);
    }

    // 6. Cloud Run / preview deployments (*.run.app)
    if (/^https:\/\/([a-z0-9-]+\.)*run\.app$/i.test(origin)) {
      return callback(null, true);
    }

    // 7. Local development domains & IP ports
    if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      return callback(null, true);
    }

    console.warn(`[CORS] Blocked request from origin: ${origin}`);
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  optionsSuccessStatus: 200,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging in development
if (ENV.NODE_ENV !== 'production') {
  app.use((req: Request, _res: Response, next: NextFunction) => {
    console.log(`[HTTP] ${req.method} ${req.url}`);
    next();
  });
}

// Health Check
app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    app: 'Shri Ram Naam Jap Backend API',
    version: '2.0.0',
    time: new Date().toISOString(),
  });
});

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/sync', syncRoutes);

// Serve built frontend static files
const clientDistPath = path.resolve(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
}

// API 404 & SPA Fallback Handler
app.use((req: Request, res: Response) => {
  if (req.path.startsWith('/api')) {
    res.status(404).json({ error: `Endpoint not found: ${req.method} ${req.originalUrl}` });
    return;
  }
  const indexPath = path.join(clientDistPath, 'index.html');
  if (req.method === 'GET' && fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
    return;
  }
  res.status(404).json({ error: `Endpoint not found: ${req.method} ${req.originalUrl}` });
});

// Central Error Handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[Unhandled Error]', err);
  res.status(err.status || 500).json({
    error: err.message || 'An unexpected server error occurred.',
  });
});

// Start listening on 0.0.0.0 and dynamic port
const server = app.listen(ENV.PORT, '0.0.0.0', () => {
  console.log(`====================================================`);
  console.log(`  Shri Ram Naam Jap Backend API v2.0`);
  console.log(`  Server running on http://0.0.0.0:${ENV.PORT}`);
  console.log(`  Environment: ${ENV.NODE_ENV}`);
  console.log(`====================================================`);
});

server.on('error', (err: NodeJS.ErrnoException) => {
  console.error('[Server] Failed to start listener:', err.message);
  process.exit(1);
});

const shutdown = (signal: string) => {
  console.log(`${signal} received. Shutting down gracefully...`);
  server.close(() => process.exit(0));
  if (typeof server.closeAllConnections === 'function') {
    server.closeAllConnections();
  }
  setTimeout(() => process.exit(0), 2000).unref();
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

export default app;
