import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError, requireUser } from "@/lib/api";
import { createCsv, createExcel, createPdfReport } from "@/lib/exports";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireUser(req, "regulations:read");
    const format = req.nextUrl.searchParams.get("format") ?? "pdf";
    const regulation = await prisma.regulation.findUniqueOrThrow({
      where: { id: params.id },
      include: {
        departments: { include: { department: true } },
        tasks: { include: { department: true } }
      }
    });
    const rows = regulation.tasks.map((task) => ({
      regulation: regulation.title,
      severity: regulation.severity,
      riskScore: regulation.riskScore,
      department: task.department.name,
      task: task.title,
      status: task.status
    }));
    if (format === "csv") {
      return new NextResponse(createCsv(rows) as any, {
        headers: {
          "content-type": "text/csv",
          "content-disposition": `attachment; filename="${regulation.id}-summary.csv"`
        }
      });
    }
    if (format === "xlsx") {
      return new NextResponse(createExcel(rows) as any, {
        headers: {
          "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "content-disposition": `attachment; filename="${regulation.id}-summary.xlsx"`
        }
      });
    }
    const pdf = await createPdfReport(regulation.title, [
      {
        heading: "Summary",
        body: regulation.summary
      },
      {
        heading: "Risk",
        body: `${regulation.severity} (${regulation.riskScore})`
      },
      {
        heading: "Departments",
        body: regulation.departments.map((item) => item.department.name).join(", ")
      },
      {
        heading: "MAPs",
        body: rows.map((row) => `${row.task} - ${row.department} - ${row.status}`).join("\n")
      }
    ]);
    return new NextResponse(pdf as any, {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `attachment; filename="${regulation.id}-summary.pdf"`
      }
    });
  } catch (error) {
    return handleApiError(error);
  }
}
