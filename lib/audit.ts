import { prisma } from './prisma';

interface AuditParams {
  actorId: string;
  actorType: 'PATIENT' | 'STAFF';
  action: string;
  details?: string;
}

/**
 * Records a security/activity event to the AuditLog table.
 * Never throws — audit failures must not break application flow.
 */
export async function logAction(params: AuditParams): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: params.actorId,
        actorType: params.actorType,
        action: params.action,
        details: params.details,
      },
    });
  } catch (err) {
    console.error('[AuditLog] Failed to write audit entry:', err);
  }
}
