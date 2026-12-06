import { NextFunction, Request, Response } from 'express';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { profiles, userRoles } from '../db/schema.ts';

const INITIAL_ADMIN_EMAILS = new Set(['t9yasin14@gmail.com']);

export interface AuthenticatedProfile {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  avatarUrl: string;
  preferredLanguage: string;
  emailVerified: boolean;
  isSuspended: boolean;
  roles: string[];
}

export interface AuthRequest extends Request {
  authUser?: AuthenticatedProfile;
}

async function syncUserProfile(
  uid: string,
  email: string,
  name: string,
  picture: string,
  emailVerified: boolean
): Promise<AuthenticatedProfile> {
  const existing = await db.select().from(profiles).where(eq(profiles.uid, uid)).limit(1);

  let profileRow = existing[0];
  if (!profileRow) {
    const inserted = await db
      .insert(profiles)
      .values({
        uid,
        email,
        fullName: name || email.split('@')[0],
        avatarUrl: picture || '',
        emailVerified,
      })
      .onConflictDoUpdate({
        target: profiles.uid,
        set: {
          email,
          emailVerified,
          updatedAt: new Date(),
        },
      })
      .returning();
    profileRow = inserted[0];
  } else {
    const updated = await db
      .update(profiles)
      .set({
        email,
        emailVerified,
        updatedAt: new Date(),
      })
      .where(eq(profiles.id, profileRow.id))
      .returning();
    profileRow = updated[0];
  }

  // Ensure default 'user' role
  await db
    .insert(userRoles)
    .values({ userId: profileRow.id, role: 'user' })
    .onConflictDoNothing();

  // Grant initial admin role to configured owner email
  if (INITIAL_ADMIN_EMAILS.has(email.toLowerCase())) {
    await db
      .insert(userRoles)
      .values({ userId: profileRow.id, role: 'admin' })
      .onConflictDoNothing();
  }

  const roleRows = await db
    .select({ role: userRoles.role })
    .from(userRoles)
    .where(eq(userRoles.userId, profileRow.id));

  return {
    id: profileRow.id,
    uid: profileRow.uid,
    email: profileRow.email,
    fullName: profileRow.fullName,
    avatarUrl: profileRow.avatarUrl,
    preferredLanguage: profileRow.preferredLanguage,
    emailVerified: profileRow.emailVerified,
    isSuspended: profileRow.isSuspended,
    roles: roleRows.map((r) => r.role),
  };
}

export const optionalAuth = async (req: AuthRequest, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  const token = authHeader.split('Bearer ')[1];
  if (!token) return next();

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const profile = await syncUserProfile(
      decoded.uid,
      decoded.email || '',
      typeof decoded.name === 'string' ? decoded.name : '',
      typeof decoded.picture === 'string' ? decoded.picture : '',
      Boolean(decoded.email_verified)
    );
    if (!profile.isSuspended) {
      req.authUser = profile;
    }
  } catch {
    // Public route continues unauthenticated if optional token is invalid
  }
  next();
};

export const requireAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const token = authHeader.split('Bearer ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const profile = await syncUserProfile(
      decoded.uid,
      decoded.email || '',
      typeof decoded.name === 'string' ? decoded.name : '',
      typeof decoded.picture === 'string' ? decoded.picture : '',
      Boolean(decoded.email_verified)
    );

    if (profile.isSuspended) {
      return res.status(403).json({ error: 'Account suspended. Contact administrator.' });
    }

    req.authUser = profile;
    next();
  } catch (error) {
    console.error('Token verification failed:', error);
    return res.status(401).json({ error: 'Invalid or expired authentication token' });
  }
};

export const requireAdmin = async (req: AuthRequest, res: Response, next: NextFunction) => {
  await requireAuth(req, res, () => {
    if (!req.authUser?.roles.includes('admin')) {
      return res.status(403).json({ error: 'Administrator privileges required' });
    }
    next();
  });
};

// Lightweight in-memory rate limiter for write endpoints
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.ip || 'unknown'}:${req.path}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (bucket.count >= maxRequests) {
      return res.status(429).json({ error: 'Too many requests. Please try again shortly.' });
    }
    bucket.count += 1;
    next();
  };
}
