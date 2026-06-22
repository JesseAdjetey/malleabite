import type { Request } from 'firebase-functions/v2/https';
import type { Response } from 'express';

/**
 * Shared CORS allowlist + helper for all browser-facing onRequest functions.
 *
 * Why this exists: several functions set `cors: true` AND manually short-circuit
 * the OPTIONS preflight (or stream the response). In those cases Firebase's
 * built-in `cors: true` does NOT attach `Access-Control-Allow-Origin`, so the
 * browser blocks the call — which is what broke Mally AI, calendar auth, canvas
 * sync, and subscription calls from https://www.malleabite.com in production.
 *
 * Use `cors: CORS_ORIGINS` in the function options AND call `applyCors(req, res)`
 * at the top of the handler. applyCors returns true if it already handled an
 * OPTIONS preflight (the handler should then `return`).
 */
export const CORS_ORIGINS: (string | RegExp)[] = [
  'http://localhost:8080',
  'http://localhost:8081',
  'http://localhost:5173',
  'http://localhost:4173',
  'http://localhost:3000',
  'https://malleabite-97d35.web.app',
  'https://malleabite-97d35.firebaseapp.com',
  'https://malleabite.vercel.app',
  'https://www.malleabite.com',
  'https://malleabite.com',
  /\.vercel\.app$/, // Vercel preview deployments
];

const isAllowed = (origin: string | undefined): boolean => {
  if (!origin) return false;
  return CORS_ORIGINS.some((o) =>
    typeof o === 'string' ? o === origin : o.test(origin)
  );
};

/**
 * Set CORS headers and handle the OPTIONS preflight.
 * @returns true if the request was a preflight that has been fully answered
 *          (the caller should `return` immediately).
 */
export const applyCors = (req: Request, res: Response): boolean => {
  const origin = req.headers.origin as string | undefined;
  // Echo the origin when it's on the allowlist; fall back to the canonical
  // production origin otherwise (never send a wildcard with credentials).
  res.set('Access-Control-Allow-Origin', isAllowed(origin) ? origin! : 'https://www.malleabite.com');
  res.set('Vary', 'Origin');
  res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.set('Access-Control-Max-Age', '3600');
    res.status(204).send('');
    return true;
  }
  return false;
};
