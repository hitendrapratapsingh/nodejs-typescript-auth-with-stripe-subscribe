import { AuditLog } from "../../database/models/AuditLog";

export class AuditService {
  static async log({
    userId = null,
    action,
    ipAddress = "unknown",
    userAgent = "unknown",
    metadata = null,
  }: {
    userId?: number | null;
    action: string;
    ipAddress?: string;
    userAgent?: string;
    metadata?: any;
  }) {
    await AuditLog.create({
      userId,
      action,
      ipAddress,
      userAgent,
      metadata,
    });
  }
}