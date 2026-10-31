import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';
import { eq } from 'drizzle-orm';

const JWT_SECRET = process.env.JWT_SECRET || 'tripnova_prod_jwt_secure_key_2026_x87';

export interface TokenPayload {
  uid: string;
  email: string;
  role: string;
  id?: number;
  name?: string;
  username?: string;
}

export interface AuthRequest extends Request {
  user?: TokenPayload;
}

export function generateToken(payload: TokenPayload, expiresIn: string = '7d'): string {
  return jwt.sign(
    {
      uid: payload.uid,
      email: payload.email,
      role: (payload.role || 'USER').toUpperCase(),
      id: payload.id,
      name: payload.name,
      username: payload.username
    },
    JWT_SECRET,
    { expiresIn, issuer: 'tripnova.ai', audience: 'tripnova_users' } as any
  );
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ success: false, error: 'Unauthorized: Missing authorization header' });
    return;
  }

  const token = authHeader.split('Bearer ')[1]?.trim();
  if (!token) {
    res.status(401).json({ success: false, error: 'Unauthorized: Invalid token format' });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: 'tripnova.ai',
      audience: 'tripnova_users'
    }) as TokenPayload;

    if (!decoded || !decoded.uid) {
      res.status(401).json({ success: false, error: 'Unauthorized: Malformed token payload' });
      return;
    }

    // Authoritative lookup in PostgreSQL database
    const dbUsers = await db.select().from(users).where(eq(users.uid, decoded.uid)).limit(1);
    if (dbUsers.length === 0) {
      res.status(401).json({ success: false, error: 'Unauthorized: User account no longer exists' });
      return;
    }

    const u = dbUsers[0];
    req.user = {
      uid: u.uid,
      email: u.email,
      role: (u.role || 'USER').toUpperCase(),
      id: u.id,
      name: u.name || `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email.split('@')[0],
      username: u.username || u.email.split('@')[0],
    };
    next();
  } catch (err: any) {
    res.status(401).json({ success: false, error: 'Unauthorized: Invalid, expired, or malformed session token' });
  }
};

export const optionalAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next();
    return;
  }

  const token = authHeader.split('Bearer ')[1]?.trim();
  if (!token) {
    next();
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: 'tripnova.ai',
      audience: 'tripnova_users'
    }) as TokenPayload;

    if (decoded && decoded.uid) {
      const dbUsers = await db.select().from(users).where(eq(users.uid, decoded.uid)).limit(1);
      if (dbUsers.length > 0) {
        const u = dbUsers[0];
        req.user = {
          uid: u.uid,
          email: u.email,
          role: (u.role || 'USER').toUpperCase(),
          id: u.id,
          name: u.name || `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email.split('@')[0],
          username: u.username || u.email.split('@')[0],
        };
      }
    }
  } catch {
    // Ignore invalid tokens for optional auth
  }
  next();
};

export const requireRole = (allowedRoles: string[]) => {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Unauthorized: Authentication required' });
      return;
    }

    const role = (req.user.role || 'USER').toUpperCase();
    if (allowedRoles.map(r => r.toUpperCase()).includes(role)) {
      next();
      return;
    }

    res.status(403).json({
      success: false,
      error: `Forbidden: Access requires one of the following roles: ${allowedRoles.join(', ')}. Current role is ${role}.`
    });
  };
};

export const requireAdmin = requireRole(['ADMIN', 'SUPER_ADMIN']);
