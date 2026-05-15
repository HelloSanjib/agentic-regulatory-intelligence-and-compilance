import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError, requireUser } from "@/lib/api";
import { createCsv, createExcel, createPdfReport } from "@/lib/exports";

export async function GET(req: NextRequest) {
  try {
    await requireUser(req, "audit:read");
    const format = req.nextUrl.searchParams.get("format") ?? "csv";
    const logs = await prisma.auditLog.findMany({
      include: { actor: true },
      orderBy: { createdAt: "desc" }
    });
    const rows = logs.map((log) => ({
      date: log.createdAt.toISOString(),
      actor: log.actor?.email ?? "system",
      action: log.action,
      entityType: log.entityType,
      entityId: log.entityId,
      metadata: JSON.stringify(log.metadata)
    }));
    if (format === "xlsx") {
      return new NextResponse(createExcel(rows) as any, {
        headers: {
          "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "content-disposition": 'attachment; filename="audit-log.xlsx"'
        }
      });
    }
    if (format === "pdf") {
      const pdf = await createPdfReport(
        "RegIntel AI Audit Log",
        rows.map((row) => ({
          heading: `${row.date} - ${row.action}`,
          body: `${row.actor} | ${row.entityType} | ${row.entityId}\n${row.metadata}`
        }))
      );
      return new NextResponse(pdf as any, {
        headers: {
          "content-type": "application/pdf",
          "content-disposition": 'attachment; filename="audit-log.pdf"'
        }
      });
    }
    return new NextResponse(createCsv(rows) as any, {
      headers: {
        "content-type": "text/csv",
        "content-disposition": 'attachment; filename="audit-log.csv"'
      }
    });
  } catch (error) {
    return handleApiError(error);
  }
}
