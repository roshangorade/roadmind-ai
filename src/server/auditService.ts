import { AuthRequest } from '../middleware/auth.ts';
import { db } from '../db/index.ts';
import { auditLogs } from '../db/schema.ts';
import { desc, eq, and, sql } from 'drizzle-orm';

export interface LogAuditParams {
  action: string;
  entityType: 'USER' | 'BOOKING' | 'PAYMENT' | 'REFUND' | 'SUPPORT_TICKET' | 'DESTINATION' | 'HOTEL' | 'RESTAURANT' | 'EVENT' | 'ALERT' | 'SETTING' | 'SYSTEM';
  entityId: string | number;
  previousValue?: any;
  newValue?: any;
  metadata?: any;
}

export async function logAudit(req: AuthRequest, params: LogAuditParams): Promise<void> {
  try {
    const actorEmail = req.user?.email || 'system@tripnova.ai';
    const actorUserId = req.user?.id || null;
    const ipAddress = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';

    // Mask sensitive fields from audit logs (passwords, card secrets, private tokens)
    const sanitize = (obj: any): any => {
      if (!obj || typeof obj !== 'object') return obj;
      const copy = Array.isArray(obj) ? [...obj] : { ...obj };
      const sensitiveKeys = ['password', 'passwordHash', 'secret', 'token', 'cvv', 'keySecret', 'apiKey'];
      for (const k in copy) {
        if (sensitiveKeys.some(s => k.toLowerCase().includes(s.toLowerCase()))) {
          copy[k] = '[REDACTED]';
        } else if (typeof copy[k] === 'object' && copy[k] !== null) {
          copy[k] = sanitize(copy[k]);
        }
      }
      return copy;
    };

    await db.insert(auditLogs).values({
      actorUserId,
      actorEmail,
      action: params.action,
      entityType: params.entityType,
      entityId: String(params.entityId),
      previousValue: sanitize(params.previousValue) || null,
      newValue: sanitize(params.newValue) || null,
      metadata: sanitize(params.metadata) || null,
      ipAddress: String(ipAddress).split(',')[0].trim(),
    });
  } catch (err) {
    console.error('Failed to write audit log:', err);
  }
}
