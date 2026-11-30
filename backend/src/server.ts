import cors from 'cors';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import session from 'express-session';
import helmet from 'helmet';
import fs from 'node:fs';
import path from 'node:path';
import { getDb, getDbDir } from './db/connection';
import { seedDatabase } from './db/seed';
import { errorHandler } from './middleware/error.middleware';
import { authRouter } from './routes/auth.routes';
import { bankingRouter } from './routes/banking.routes';
import { labRouter } from './routes/lab.routes';

console.log('[NovaTrust] Starting server initialization...');

process.on('uncaughtException', (err) => {
  console.error('[NovaTrust UncaughtException]', err);
});
process.on('unhandledRejection', (reason) => {
  console.error('[NovaTrust UnhandledRejection]', reason);
});

dotenv.config();

const PORT = Number(process.env.PORT ?? 4000);
const CORS_ORIGIN = process.env.CORS_ORIGIN ?? 'http://localhost:5173';
const PUBLIC_TUNNEL = process.env.PUBLIC_TUNNEL === 'true';
const SESSION_SECRET =
  process.env.SESSION_SECRET ?? 'novatrust-local-dev-session-secret-2026';

export function bootstrapDatabase(): void {
  getDb();
  seedDatabase();
}

function isAllowedCorsOrigin(origin: string | undefined): boolean {
  if (!origin) return true;
  const configured = CORS_ORIGIN.split(',').map((item) => item.trim());
  if (configured.includes(origin)) return true;
  if (PUBLIC_TUNNEL) {
    try {
      const parsed = new URL(origin);
      if (
        (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
        (parsed.hostname === 'localhost' ||
          parsed.hostname === '127.0.0.1' ||
          parsed.hostname === 'vercel.app' ||
          parsed.hostname.endsWith('.vercel.app') ||
          parsed.hostname === 'onrender.com' ||
          parsed.hostname.endsWith('.onrender.com'))
      ) {
        return true;
      }
    } catch {
      return false;
    }
  }
  return false;
}

export function createApp(): express.Express {
  const app = express();
  const dbDir = getDbDir();
  fs.mkdirSync(dbDir, { recursive: true });

  if (PUBLIC_TUNNEL) {
    app.set('trust proxy', 1);
  }

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: PUBLIC_TUNNEL
        ? { policy: 'cross-origin' }
        : undefined,
    })
  );
  app.use(
    cors({
      origin: (origin, callback) => {
        if (isAllowedCorsOrigin(origin)) {
          callback(null, true);
        } else {
          callback(null, false);
        }
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use((req, _res, next) => {
    if (
      req.body &&
      typeof req.body === 'object' &&
      !Array.isArray(req.body) &&
      typeof req.body._b64 === 'string' &&
      Object.keys(req.body).length === 1
    ) {
      try {
        const decoded = Buffer.from(req.body._b64, 'base64').toString('utf8');
        req.body = JSON.parse(decoded);
      } catch {
        // Keep original body if decode fails
      }
    }
    next();
  });

  app.use(
    session({
      name: 'novatrust.sid',
      secret: SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      proxy: PUBLIC_TUNNEL,
      cookie: {
        httpOnly: true,
        sameSite: PUBLIC_TUNNEL ? 'none' : 'lax',
        secure: PUBLIC_TUNNEL,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      },
    })
  );

  app.get('/api/health', (_req: Request, res: Response) => {
    const db = getDb();
    const row = db
      .prepare<[], { ok: number }>('SELECT 1 AS ok')
      .get();
    res.json({
      success: true,
      data: {
        status: 'ok',
        service: 'novatrust-backend',
        database: row?.ok === 1 ? 'connected' : 'unavailable',
        timestamp: new Date().toISOString(),
      },
    });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/banking', bankingRouter);
  app.use('/api/lab', labRouter);

  let frontendDist = path.resolve(__dirname, '../../frontend/dist');
  if (!fs.existsSync(frontendDist)) {
    frontendDist = path.resolve(process.cwd(), 'frontend/dist');
  }
  if (fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
    app.get('*', (req: Request, res: Response, next) => {
      if (req.path.startsWith('/api/')) {
        return next();
      }
      res.sendFile(path.join(frontendDist, 'index.html'));
    });
  }

  app.use((_req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Endpoint không tồn tại.',
      },
    });
  });

  app.use(errorHandler);

  return app;
}

if (require.main === module) {
  bootstrapDatabase();
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`[NovaTrust Backend] Ready at http://localhost:${PORT}`);
  });
}
