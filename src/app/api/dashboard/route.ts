import { NextResponse, type NextRequest } from "next/server";
import { subDays } from "date-fns";
import { prisma } from "@/lib/prisma";
import { handleApiError, requireUser } from "@/lib/api";

export async function GET(req: NextRequest) {
  try {
    await requireUser(req, "dashboard:read");
    const [
      totalRegulations,
      pendingTasks,
      highRiskRegulations,
      overdueActions,
      approvedTasks,
      totalTasks,
      recentRegulations,
      activeWorkflows,
      departments,
      severityGroups,
      auditCount
    ] = await Promise.all([
      prisma.regulation.count(),
      prisma.task.count({ where: { status: { in: ["PENDING", "IN_REVIEW"] } } }),
      prisma.regulation.count({ where: { severity: { in: ["HIGH", "CRITICAL"] } } }),
      prisma.task.count({ where: { status: { in: ["OVERDUE", "ESCALATED"] } } }),
      prisma.task.count({ where: { status: "APPROVED" } }),
      prisma.task.count(),
      prisma.regulation.findMany({
        orderBy: { updatedAt: "desc" },
        take: 5
      }),
      prisma.workflowRun.count({ where: { status: "RUNNING" } }),
      prisma.department.findMany({
        include: {
          tasks: true
        }
      }),
      prisma.regulation.groupBy({
        by: ["severity"],
        _count: { severity: true }
      }),
      prisma.auditLog.count({
        where: { createdAt: { gte: subDays(new Date(), 30) } }
      })
    ]);

    const trend = await Promise.all(
      Array.from({ length: 7 }, (_, index) => subDays(new Date(), 6 - index)).map(async (day) => {
        const nextDay = new Date(day);
        nextDay.setDate(nextDay.getDate() + 1);
        const completed = await prisma.task.count({
          where: {
            status: "APPROVED",
            approvedAt: {
              gte: day,
              lt: nextDay
            }
          }
        });
        return {
          date: day.toISOString().slice(5, 10),
          completed
        };
      })
    );

    const departmentPerformance = departments.map((department) => ({
      name: department.name,
      workload: department.tasks.length,
      completion:
        department.tasks.length === 0
          ? 0
          : Math.round(
              (department.tasks.filter((task) => task.status === "APPROVED").length /
                department.tasks.length) *
                100
            ),
      risk: department.tasks.filter((task) => ["HIGH", "CRITICAL"].includes(task.priority)).length
    }));

    return NextResponse.json({
      metrics: {
        totalRegulations,
        pendingTasks,
        highRiskRegulations,
        completionRate: totalTasks === 0 ? 0 : Math.round((approvedTasks / totalTasks) * 100),
        overdueActions,
        auditReadiness: Math.max(0, Math.min(100, 100 - overdueActions * 8 + auditCount))
      },
      recentRegulations,
      activeWorkflows,
      trend,
      departmentPerformance,
      severityBreakdown: severityGroups.map((group) => ({
        name: group.severity,
        value: group._count.severity
      })),
      aiConfidence: [
        { name: "Reader", value: 94 },
        { name: "Risk", value: 89 },
        { name: "MAP", value: 91 },
        { name: "Routing", value: 93 },
        { name: "Audit", value: 88 }
      ]
    });
  } catch (error) {
    return handleApiError(error);
  }
}
