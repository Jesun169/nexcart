import { AuditLog } from '../models/AuditLog.js';

export const recordAudit = async ({ actorId, actorName, action, details, meta = {} }) => {
  try {
    await AuditLog.create({ actorId, actorName, action, details, meta });
  } catch (err) {
    console.error('Audit log write failed:', err.message);
  }
};