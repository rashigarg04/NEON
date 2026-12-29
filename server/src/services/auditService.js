import AuditLog from '../models/AuditLog.js';

/**
 * Records an immutable administrative/security audit event.
 * Never logs passwords, JWTs, API keys, or raw document file buffers.
 */
export async function recordAuditEvent({
  eventType,
  user = null,
  targetType = '',
  targetId = '',
  summary = '',
}) {
  try {
    return await AuditLog.create({
      eventType: String(eventType || 'unknown').slice(0, 80),
      actor: user?._id || null,
      actorEmail: user?.email || '',
      actorRole: user?.role || 'guest',
      targetType: String(targetType || '').slice(0, 60),
      targetId: targetId ? String(targetId).slice(0, 80) : '',
      summary: String(summary || '').slice(0, 300),
    });
  } catch (error) {
    console.warn(`[AUDIT] Failed to record event ${eventType}: ${error.message}`);
    return null;
  }
}
