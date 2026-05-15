import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

type AuditInput = {
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown>;
  req?: NextRequest;
};

export async function logAudit({
  actorId,
  action,
  entityType,
  entityId,
  metadata = {},
  req
}: AuditInput) {
  return prisma.auditLog.create({
    data: {
      actorId: actorId ?? null,
      action,
      entityType,
      entityId,
      metadata: metadata as any,
      ipAddress: req?.headers.get("x-forwarded-for") ?? null,
      userAgent: req?.headers.get("user-agent") ?? null
    }
  });
}
