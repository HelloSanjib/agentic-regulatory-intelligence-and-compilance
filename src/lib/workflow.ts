import { isBefore, subHours } from "date-fns";
import { prisma } from "@/lib/prisma";
import { createNotification } from "@/lib/notifications";

export async function runSlaSweep() {
  const now = new Date();
  const tasks = await prisma.task.findMany({
    where: {
      status: { in: ["PENDING", "IN_REVIEW"] }
    },
    include: {
      assignedUser: true,
      department: {
        include: {
          users: {
            where: { role: { name: "DEPARTMENT_HEAD" } }
          }
        }
      }
    }
  });

  const updates = [];
  for (const task of tasks) {
    if (isBefore(task.dueDate, now)) {
      const status = task.status === "OVERDUE" ? "ESCALATED" : "OVERDUE";
      updates.push(
        prisma.task.update({
          where: { id: task.id },
          data: { status }
        })
      );

      const recipients = [
        ...(task.assignedUser ? [task.assignedUser] : []),
        ...task.department.users
      ];
      await Promise.all(
        recipients.map((user) =>
          createNotification({
            userId: user.id,
            type: status === "ESCALATED" ? "ESCALATION" : "WARNING",
            title: `${status === "ESCALATED" ? "Escalated" : "Overdue"} MAP`,
            message: `${task.title} is ${status.toLowerCase()}.`,
            sendEmail: true
          })
        )
      );
    } else if (isBefore(task.dueDate, subHours(now, -24))) {
      if (task.assignedUser) {
        await createNotification({
          userId: task.assignedUser.id,
          type: "TASK",
          title: "MAP due within 24 hours",
          message: `${task.title} is due soon.`,
          sendEmail: true
        });
      }
    }
  }

  await Promise.all(updates);
  return updates.length;
}
