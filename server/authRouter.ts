import { Router, type IRouter, type NextFunction, type Request, type Response } from 'express';
import {
  buildAuthUser,
  createSessionRecord,
  deleteSession,
  getUserById,
  getValidSession,
  isAdminEmail,
  upsertFirebaseUser,
  type DbUserRow,
} from './db.ts';
import { verifyFirebaseIdToken } from './firebaseTokenVerifier.ts';
import { ADMIN_EMAIL } from '../src/types/lyrihost.ts';

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface AuthenticatedRequest extends Request {
  authUser?: DbUserRow;
  authToken?: string;
}

export function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader) {
    const match = authHeader.match(/^Bearer\s+([A-Za-z0-9_-]+)$/i);
    if (match) return match[1];
  }
  const queryToken = req.query?.token;
  if (typeof queryToken === 'string' && /^[A-Za-z0-9_-]{16,128}$/.test(queryToken)) {
    return queryToken;
  }
  return null;
}

export function resolveAuthenticatedUser(req: Request): DbUserRow | null {
  const token = extractBearerToken(req);
  if (!token) return null;
  const session = getValidSession(token);
  if (!session) return null;
  const user = getUserById(session.user_id);
  if (!user || user.verified !== 1) return null;
  return user;
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please log in.' });
    return;
  }
  const session = getValidSession(token);
  if (!session) {
    res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
    return;
  }
  const user = getUserById(session.user_id);
  if (!user || user.verified !== 1) {
    res.status(401).json({ error: 'Account not found or inactive.' });
    return;
  }
  req.authUser = user;
  req.authToken = token;
  next();
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const user = req.authUser;
  if (!user || !isAdminEmail(user.email)) {
    res.status(403).json({
      error: `Forbidden: Administrator access is restricted strictly to ${ADMIN_EMAIL}.`,
    });
    return;
  }
  next();
}

export function createAuthRouter(): IRouter {
  const router: IRouter = Router();

  router.get('/me', (req, res) => {
    const token = extractBearerToken(req);
    if (!token) {
      res.status(401).json({ error: 'Not authenticated.' });
      return;
    }
    const session = getValidSession(token);
    if (!session) {
      res.status(401).json({ error: 'Session expired or invalid.' });
      return;
    }
    const existing = getUserById(session.user_id);
    if (!existing || existing.verified !== 1) {
      res.status(401).json({ error: 'Account not found or inactive.' });
      return;
    }

    res.json({
      user: buildAuthUser(existing),
    });
  });

  // Exchange a verified Firebase Auth ID token (Google or Email/Password) for a Lyrihost session token
  router.post('/firebase', async (req, res) => {
    try {
      const body = (req.body ?? {}) as {
        idToken?: string;
        acceptedTerms?: boolean;
      };
      const idToken = typeof body.idToken === 'string' ? body.idToken.trim() : '';
      if (!idToken) {
        res.status(400).json({ error: 'Missing Firebase ID token.' });
        return;
      }

      const verified = await verifyFirebaseIdToken(idToken);
      const user = upsertFirebaseUser({
        uid: verified.uid,
        email: verified.email,
        acceptedTerms: body.acceptedTerms,
      });

      const session = createSessionRecord(user, SESSION_TTL_MS);

      res.json({
        token: session.token,
        user: buildAuthUser(user),
      });
    } catch (err) {
      res.status(401).json({
        error: err instanceof Error ? err.message : 'Firebase authentication verification failed.',
      });
    }
  });

  router.post('/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) {
      deleteSession(token);
    }
    res.json({ ok: true });
  });

  return router;
}
