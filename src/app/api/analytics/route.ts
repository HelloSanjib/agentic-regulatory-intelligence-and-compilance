import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError, requireUser } from "@/lib/api";

export async function GET(req: NextRequest) {
  try {
    await requireUser(req, "analytics:read");
    const [tasks, regulations, departments] = await Promise.all([
      prisma.task.findMany({ include: { department: true } }),
      prisma.regulation.findMany(),
      prisma.department.findMany()
    ]);
    return NextResponse.json({
      tasksByStatus: Object.entries(
        tasks.reduce<Record<string, number>>((accumulator, task) => {
          accumulator[task.status] = (accumulator[task.status] ?? 0) + 1;
          return accumulator;
        }, {})
      ).map(([name, value]) => ({ name, value })),
      severityByRegulation: Object.entries(
        regulations.reduce<Record<string, number>>((accumulator, regulation) => {
          accumulator[regulation.severity] = (accumulator[regulation.severity] ?? 0) + 1;
          return accumulator;
        }, {})
      ).map(([name, value]) => ({ name, value })),
      heatmap: departments.map((department) => {
        const departmentTasks = tasks.filter((task) => task.departmentId === department.id);
        return {
          department: department.name,
          open: departmentTasks.filter((task) => task.status !== "APPROVED").length,
          critical: departmentTasks.filter((task) => task.priority === "CRITICAL").length,
          overdue: departmentTasks.filter((task) => ["OVERDUE", "ESCALATED"].includes(task.status)).length
        };
      })
    });
  } catch (error) {
    return handleApiError(error);
  }
}
