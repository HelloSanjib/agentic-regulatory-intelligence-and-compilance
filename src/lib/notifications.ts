import nodemailer from "nodemailer";
import { NotificationType } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type NotificationInput = {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  sendEmail?: boolean;
};

function createTransporter() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT ?? 587) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
}

export function isEmailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

export async function createNotification({
  userId,
  type,
  title,
  message,
  sendEmail = false
}: NotificationInput) {
  const notification = await prisma.notification.create({
    data: { userId, type, title, message }
  });

  if (sendEmail) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    const transporter = createTransporter();
    if (user && transporter) {
      await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: user.email,
        subject: title,
        text: message
      });
    }
  }

  return notification;
}
