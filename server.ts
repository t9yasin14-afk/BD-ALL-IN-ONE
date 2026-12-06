import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { directoryRouter } from './src/server/directoryRoutes.ts';
import { userRouter } from './src/server/userRoutes.ts';
import { adminRouter } from './src/server/adminRoutes.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Basic security headers (without blocking iframe preview)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Allow cross-origin read access strictly for public unauthenticated directory endpoints
  app.use('/api', (req, res, next) => {
    const isPublicReadRoute =
      req.path === '/bootstrap' || req.path === '/websites' || req.path.startsWith('/websites/');
    if (isPublicReadRoute && (req.method === 'GET' || req.method === 'OPTIONS')) {
      const configuredOrigin = process.env.CORS_ORIGIN?.trim();
      const requestOrigin = req.headers.origin;
      if (configuredOrigin) {
        if (requestOrigin && requestOrigin === configuredOrigin) {
          res.setHeader('Access-Control-Allow-Origin', configuredOrigin);
          res.setHeader('Vary', 'Origin');
        }
      } else {
        res.setHeader('Access-Control-Allow-Origin', '*');
      }
      res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      if (req.method === 'OPTIONS') {
        return res.status(204).end();
      }
    }
    next();
  });

  // API & SEO routes
  app.use(directoryRouter);
  app.use(userRouter);
  app.use(adminRouter);
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { maxAge: '7d' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BD ALL IN ONE server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
