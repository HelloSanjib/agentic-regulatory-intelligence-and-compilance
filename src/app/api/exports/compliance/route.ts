import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError, requireUser } from "@/lib/api";
import { createCsv, createExcel, createPdfReport } from "@/lib/exports";

export async function GET(req: NextRequest) {
  try {
    await requireUser(req, "analytics:read");
    const format = req.nextUrl.searchParams.get("format") ?? "pdf";
    const tasks = await prisma.task.findMany({
      include: {
        regulation: true,
        department: true,
        assignedUser: true
      }
    });
    const rows = tasks.map((task) => ({
      regulation: task.regulation.title,
      task: task.title,
      department: task.department.name,
      assignee: task.assignedUser?.email ?? "Unassigned",
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate.toISOString()
    }));
    if (format === "csv") {
      return new NextResponse(createCsv(rows) as any, {
        headers: {
          "content-type": "text/csv",
          "content-disposition": 'attachment; filename="compliance-report.csv"'
        }
      });
    }
    if (format === "xlsx") {
      return new NextResponse(createExcel(rows) as any, {
        headers: {
          "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "content-disposition": 'attachment; filename="compliance-report.xlsx"'
        }
      });
    }
    const pdf = await createPdfReport(
      "RegIntel AI Compliance Report",
      rows.map((row) => ({
        heading: `${row.task} - ${row.status}`,
        body: `${row.regulation}\n${row.department} | ${row.assignee} | ${row.priority} | Due ${row.dueDate}`
      }))
    );
    return new NextResponse(pdf as any, {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": 'attachment; filename="compliance-report.pdf"'
      }
    });
  } catch (error) {
    return handleApiError(error);
  }
}
