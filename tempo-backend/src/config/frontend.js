import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');

export function registerFrontendRoutes(app) {
  if (!env.serveFrontends) return;

  const publicDist = path.join(repoRoot, 'tempo-frontEnd/dist');
  const adminDist = path.join(repoRoot, 'tempo-admin/dist');
  const publicIndex = path.join(publicDist, 'index.html');
  const adminIndex = path.join(adminDist, 'index.html');

  if (!fs.existsSync(publicIndex) || !fs.existsSync(adminIndex)) {
    console.warn(
      '[Frontends] Build output missing — run `npm run build` from repo root before SERVE_FRONTENDS=true'
    );
    return;
  }

  app.get('/admin', (_req, res) => res.sendFile(adminIndex));

  app.use('/admin', express.static(adminDist, { index: 'index.html', redirect: false }));
  app.get(/^\/admin\/.+$/, (req, res, next) => {
    if (path.extname(req.path)) return next();
    res.sendFile(adminIndex);
  });

  app.use(express.static(publicDist, { index: false, redirect: false }));
  app.get(/^(?!\/api|\/uploads|\/admin).*/, (_req, res) => {
    res.sendFile(publicIndex);
  });

  console.log('Serving frontend builds: public + /admin');
}
