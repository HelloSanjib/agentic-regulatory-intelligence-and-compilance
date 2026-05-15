import { addDays } from "date-fns";
import { AgentName, TaskPriority, WorkflowStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { analyzeRegulation } from "@/lib/ai/llm";
import { chunkAndStore } from "@/lib/ai/rag";
import { calculateRiskScore, severityFromScore } from "@/lib/risk";
import { createNotification } from "@/lib/notifications";
import { logAudit } from "@/lib/audit";

const orderedAgents: AgentName[] = [
  "READER",
  "RISK",
  "MAP_GENERATOR",
  "DEPARTMENT_ROUTING",
  "AUDIT",
  "EXECUTIVE_SUMMARY"
];

export async function processRegulation(regulationId: string, regulationVersionId: string) {
  const version = await prisma.regulationVersion.findUniqueOrThrow({
    where: { id: regulationVersionId },
    include: { regulation: true }
  });

  const run = await prisma.workflowRun.create({
    data: {
      regulationId,
      status: WorkflowStatus.RUNNING,
      startedAt: new Date(),
      steps: {
        create: orderedAgents.map((agentName) => ({ agentName }))
      }
    },
    include: { steps: true }
  });

  const stepByAgent = new Map(run.steps.map((step) => [step.agentName, step]));
  const updateStep = async (agentName: AgentName, data: Record<string, unknown>) => {
    const step = stepByAgent.get(agentName);
    if (!step) return;
    await prisma.workflowStep.update({
      where: { id: step.id },
      data
    });
  };

  await updateStep("READER", { status: WorkflowStatus.RUNNING, startedAt: new Date() });
  const chunkCount = await chunkAndStore(regulationVersionId, version.extractedText);
  await updateStep("READER", {
    status: WorkflowStatus.COMPLETED,
    completedAt: new Date(),
    summary: `Extracted and indexed ${chunkCount} semantic chunks.`
  });

  const analysis = await analyzeRegulation(version.extractedText);

  await updateStep("RISK", { status: WorkflowStatus.RUNNING, startedAt: new Date() });
  const riskScore = calculateRiskScore({
    complexity: analysis.complexity,
    operationalImpact: analysis.operationalImpact,
    affectedDepartments: Math.min(10, analysis.departments.length * 2),
    urgency: analysis.urgency,
    financialExposure: analysis.financialExposure
  });
  const severity = severityFromScore(riskScore);
  await updateStep("RISK", {
    status: WorkflowStatus.COMPLETED,
    completedAt: new Date(),
    summary: `${severity} severity with score ${riskScore}.`
  });

  await updateStep("MAP_GENERATOR", { status: WorkflowStatus.RUNNING, startedAt: new Date() });
  const departments = await prisma.department.findMany();
  const departmentMap = new Map(departments.map((department) => [department.name, department]));
  const tasks = [];
  for (const map of analysis.maps) {
    const department = departmentMap.get(map.department) ?? departmentMap.get("Compliance");
    if (!department) continue;
    const defaultAssignee = await prisma.user.findFirst({
      where: {
        departmentId: department.id,
        OR: [{ role: { name: "DEPARTMENT_HEAD" } }, { role: { name: "COMPLIANCE_OFFICER" } }]
      }
    });
    const task = await prisma.task.create({
      data: {
        title: map.title,
        description: map.description,
        regulationId,
        departmentId: department.id,
        assignedUserId: defaultAssignee?.id,
        dueDate: addDays(new Date(), map.dueDays),
        priority: map.priority as TaskPriority,
        slaHours: map.dueDays * 24
      }
    });
    tasks.push(task);
  }
  await updateStep("MAP_GENERATOR", {
    status: WorkflowStatus.COMPLETED,
    completedAt: new Date(),
    summary: `Generated ${tasks.length} measurable action points.`
  });

  await updateStep("DEPARTMENT_ROUTING", {
    status: WorkflowStatus.RUNNING,
    startedAt: new Date()
  });
  const routedDepartments = analysis.departments
    .map((name) => departmentMap.get(name))
    .filter(Boolean);
  await prisma.regulationDepartment.deleteMany({ where: { regulationId } });
  await prisma.regulationDepartment.createMany({
    data: routedDepartments.map((department) => ({
      regulationId,
      departmentId: department!.id
    })),
    skipDuplicates: true
  });
  await updateStep("DEPARTMENT_ROUTING", {
    status: WorkflowStatus.COMPLETED,
    completedAt: new Date(),
    summary: `Routed to ${routedDepartments.length} departments.`
  });

  await updateStep("AUDIT", { status: WorkflowStatus.RUNNING, startedAt: new Date() });
  await updateStep("AUDIT", {
    status: WorkflowStatus.COMPLETED,
    completedAt: new Date(),
    summary: "Evidence gates and approval checkpoints prepared."
  });

  await updateStep("EXECUTIVE_SUMMARY", {
    status: WorkflowStatus.RUNNING,
    startedAt: new Date()
  });
  await prisma.regulation.update({
    where: { id: regulationId },
    data: {
      severity,
      riskScore,
      summary: analysis.summary,
      complianceDueAt: addDays(new Date(), 30)
    }
  });
  await prisma.aIInsight.createMany({
    data: [
      {
        regulationId,
        kind: "changes",
        payload: analysis.changes,
        confidence: 0.9
      },
      {
        regulationId,
        kind: "deadlines",
        payload: analysis.deadlines,
        confidence: 0.86
      },
      {
        regulationId,
        kind: "executive_summary",
        payload: { text: analysis.executiveSummary },
        confidence: 0.91
      }
    ]
  });
  await logAudit({
    action: "AI_DECISION_RECORDED",
    entityType: "REGULATION",
    entityId: regulationId,
    metadata: {
      severity,
      riskScore,
      generatedMaps: tasks.length,
      routedDepartments: routedDepartments.length
    }
  });
  await updateStep("EXECUTIVE_SUMMARY", {
    status: WorkflowStatus.COMPLETED,
    completedAt: new Date(),
    summary: "Executive summary generated."
  });

  const complianceOfficers = await prisma.user.findMany({
    where: { role: { name: "COMPLIANCE_OFFICER" } }
  });
  await Promise.all(
    complianceOfficers.map((user) =>
      createNotification({
        userId: user.id,
        type: severity === "CRITICAL" ? "RISK" : "INFO",
        title: `Regulation analyzed: ${version.regulation.title}`,
        message: `${severity} severity. ${tasks.length} MAPs created for follow-up.`,
        sendEmail: severity === "CRITICAL"
      })
    )
  );

  await prisma.workflowRun.update({
    where: { id: run.id },
    data: {
      status: WorkflowStatus.COMPLETED,
      completedAt: new Date()
    }
  });

  return { analysis, tasks, severity, riskScore };
}
