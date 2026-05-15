import { PrismaClient, RoleName } from "@prisma/client";
import { addDays, subDays } from "date-fns";
import { createHash } from "crypto";
import { readFile } from "fs/promises";
import path from "path";
import bcrypt from "bcryptjs";
import { chunkAndStore } from "../src/lib/ai/rag";

const prisma = new PrismaClient();

const departments = [
  ["Compliance", "Policy governance, regulatory interpretation, and attestation"],
  ["Operations", "Branch and process execution"],
  ["Cybersecurity", "Technology controls and cyber resilience"],
  ["Finance", "Financial reporting and reconciliations"],
  ["Risk", "Enterprise and operational risk"],
  ["Legal", "Legal review and contractual impact"],
  ["HR", "Training, staffing, and employee policy"],
  ["Treasury", "Liquidity and market operations"]
] as const;

const roles: Array<[RoleName, string]> = [
  ["SUPER_ADMIN", "Full system control"],
  ["COMPLIANCE_OFFICER", "Regulation ingestion and task oversight"],
  ["RISK_MANAGER", "Risk review and analytics"],
  ["AUDITOR", "Read-only audit and evidence review"],
  ["DEPARTMENT_HEAD", "Department approvals and workload"],
  ["EMPLOYEE", "Assigned task execution"]
];

async function main() {
  await Promise.all(
    roles.map(([name, description]) =>
      prisma.role.upsert({
        where: { name },
        update: { description },
        create: { name, description }
      })
    )
  );

  await Promise.all(
    departments.map(([name, description]) =>
      prisma.department.upsert({
        where: { name },
        update: { description },
        create: { name, description }
      })
    )
  );

  const allRoles = await prisma.role.findMany();
  const allDepartments = await prisma.department.findMany();
  const role = (name: RoleName) => allRoles.find((item) => item.name === name)!;
  const department = (name: string) => allDepartments.find((item) => item.name === name)!;
  const passwordHash = await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD ?? "RegIntel!2026", 12);

  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: process.env.SEED_ADMIN_EMAIL ?? "admin@regintel.local" },
      update: {},
      create: {
        name: "Asha Menon",
        email: process.env.SEED_ADMIN_EMAIL ?? "admin@regintel.local",
        passwordHash,
        roleId: role("SUPER_ADMIN").id,
        departmentId: department("Compliance").id
      }
    }),
    prisma.user.upsert({
      where: { email: "compliance@regintel.local" },
      update: {},
      create: {
        name: "Rohan Iyer",
        email: "compliance@regintel.local",
        passwordHash,
        roleId: role("COMPLIANCE_OFFICER").id,
        departmentId: department("Compliance").id
      }
    }),
    prisma.user.upsert({
      where: { email: "risk@regintel.local" },
      update: {},
      create: {
        name: "Meera Shah",
        email: "risk@regintel.local",
        passwordHash,
        roleId: role("RISK_MANAGER").id,
        departmentId: department("Risk").id
      }
    }),
    prisma.user.upsert({
      where: { email: "cyberhead@regintel.local" },
      update: {},
      create: {
        name: "Vikram Rao",
        email: "cyberhead@regintel.local",
        passwordHash,
        roleId: role("DEPARTMENT_HEAD").id,
        departmentId: department("Cybersecurity").id
      }
    }),
    prisma.user.upsert({
      where: { email: "auditor@regintel.local" },
      update: {},
      create: {
        name: "Nisha Kapoor",
        email: "auditor@regintel.local",
        passwordHash,
        roleId: role("AUDITOR").id,
        departmentId: department("Compliance").id
      }
    })
  ]);

  const kycText = await readFile(path.join(process.cwd(), "sample-data", "kyc-policy-update.txt"), "utf8");
  const cyberText = await readFile(
    path.join(process.cwd(), "sample-data", "cyber-resilience-update.txt"),
    "utf8"
  );

  const kyc = await prisma.regulation.upsert({
    where: { id: "seed-kyc-regulation" },
    update: {},
    create: {
      id: "seed-kyc-regulation",
      title: "KYC Policy Refresh 2026",
      regulator: "Reserve Bank",
      sourceReference: "RBI/2026/KYC/014",
      severity: "HIGH",
      riskScore: 78,
      summary:
        "High-risk customer records require refresh, onboarding controls expand, and weekly exception reporting is mandated.",
      complianceDueAt: addDays(new Date(), 30)
    }
  });
  const cyber = await prisma.regulation.upsert({
    where: { id: "seed-cyber-regulation" },
    update: {},
    create: {
      id: "seed-cyber-regulation",
      title: "Cyber Resilience Directive",
      regulator: "Reserve Bank",
      sourceReference: "RBI/2026/CYBER/008",
      severity: "CRITICAL",
      riskScore: 89,
      summary:
        "Privileged access reviews, six-hour incident notification, and immutable logs are required for critical systems.",
      complianceDueAt: addDays(new Date(), 14)
    }
  });

  const kycVersion = await prisma.regulationVersion.upsert({
    where: { regulationId_versionNumber: { regulationId: kyc.id, versionNumber: 1 } },
    update: {},
    create: {
      regulationId: kyc.id,
      versionNumber: 1,
      fileName: "kyc-policy-update.txt",
      fileType: "text/plain",
      filePath: "sample-data/kyc-policy-update.txt",
      extractedText: kycText,
      checksum: createHash("sha256").update(kycText).digest("hex")
    }
  });
  const cyberVersion = await prisma.regulationVersion.upsert({
    where: { regulationId_versionNumber: { regulationId: cyber.id, versionNumber: 1 } },
    update: {},
    create: {
      regulationId: cyber.id,
      versionNumber: 1,
      fileName: "cyber-resilience-update.txt",
      fileType: "text/plain",
      filePath: "sample-data/cyber-resilience-update.txt",
      extractedText: cyberText,
      checksum: createHash("sha256").update(cyberText).digest("hex")
    }
  });
  await prisma.regulation.update({
    where: { id: kyc.id },
    data: { currentVersionId: kycVersion.id }
  });
  await prisma.regulation.update({
    where: { id: cyber.id },
    data: { currentVersionId: cyberVersion.id }
  });

  await chunkAndStore(kycVersion.id, kycText);
  await chunkAndStore(cyberVersion.id, cyberText);

  await prisma.regulationDepartment.createMany({
    data: [
      { regulationId: kyc.id, departmentId: department("Compliance").id },
      { regulationId: kyc.id, departmentId: department("Operations").id },
      { regulationId: cyber.id, departmentId: department("Cybersecurity").id },
      { regulationId: cyber.id, departmentId: department("Operations").id },
      { regulationId: cyber.id, departmentId: department("Risk").id },
      { regulationId: cyber.id, departmentId: department("Legal").id }
    ],
    skipDuplicates: true
  });

  await prisma.aIInsight.createMany({
    data: [
      {
        regulationId: kyc.id,
        kind: "changes",
        payload: ["Beneficial ownership refresh", "Weekly exception reporting"],
        confidence: 0.93
      },
      {
        regulationId: cyber.id,
        kind: "changes",
        payload: ["Quarterly privileged access review", "Six-hour incident notification"],
        confidence: 0.95
      }
    ]
  });

  await prisma.task.createMany({
    data: [
      {
        title: "Refresh high-risk customer records",
        description: "Revalidate beneficial ownership and source-of-funds evidence for high-risk customers.",
        regulationId: kyc.id,
        departmentId: department("Compliance").id,
        assignedUserId: users[1].id,
        dueDate: addDays(new Date(), 12),
        priority: "HIGH",
        status: "IN_REVIEW"
      },
      {
        title: "Launch weekly exception reporting",
        description: "Create recurring KYC exception report for Compliance and Operations leadership.",
        regulationId: kyc.id,
        departmentId: department("Operations").id,
        dueDate: addDays(new Date(), 7),
        priority: "HIGH",
        status: "PENDING"
      },
      {
        title: "Complete privileged access review",
        description: "Review privileged accounts across internet-facing payment systems and retain evidence.",
        regulationId: cyber.id,
        departmentId: department("Cybersecurity").id,
        assignedUserId: users[3].id,
        dueDate: subDays(new Date(), 1),
        priority: "CRITICAL",
        status: "OVERDUE"
      }
    ],
    skipDuplicates: true
  });

  await prisma.workflowRun.create({
    data: {
      regulationId: cyber.id,
      status: "COMPLETED",
      startedAt: subDays(new Date(), 2),
      completedAt: subDays(new Date(), 2),
      steps: {
        create: [
          ["READER", "Extracted and indexed 1 semantic chunk."],
          ["RISK", "CRITICAL severity with score 89."],
          ["MAP_GENERATOR", "Generated 3 measurable action points."],
          ["DEPARTMENT_ROUTING", "Routed to 4 departments."],
          ["AUDIT", "Evidence gates and approval checkpoints prepared."],
          ["EXECUTIVE_SUMMARY", "Executive summary generated."]
        ].map(([agentName, summary]) => ({
          agentName: agentName as never,
          status: "COMPLETED",
          summary: summary as string,
          startedAt: subDays(new Date(), 2),
          completedAt: subDays(new Date(), 2)
        }))
      }
    }
  });

  await prisma.auditLog.createMany({
    data: [
      {
        actorId: users[0].id,
        action: "SYSTEM_SEEDED",
        entityType: "SYSTEM",
        entityId: "seed",
        metadata: { source: "prisma/seed.ts" }
      },
      {
        actorId: users[1].id,
        action: "TASK_UPDATED",
        entityType: "TASK",
        entityId: "seed-map",
        metadata: { status: "IN_REVIEW" }
      }
    ]
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: users[1].id,
        type: "TASK",
        title: "KYC MAP awaiting review",
        message: "Refresh high-risk customer records is ready for approval."
      },
      {
        userId: users[0].id,
        type: "RISK",
        title: "Critical cyber regulation",
        message: "Cyber Resilience Directive requires executive attention."
      }
    ]
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
