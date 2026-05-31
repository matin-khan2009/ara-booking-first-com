import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { queueNotification } from "@/lib/notifications";
import { reminderMessage } from "@/lib/sms";

export async function GET(req: NextRequest) {
  const secret = req.headers.get("authorization");
  if (secret !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  let remindersSent = 0;
  let expiredCancelled = 0;

  const regularAppointments = await prisma.appointment.findMany({
    where: {
      isRegular: true,
      reminderDays: { not: null },
      status: "COMPLETED",
    },
    include: { service: true, salon: true },
  });

  for (const apt of regularAppointments) {
    const completedDate = new Date(apt.updatedAt);
    const daysSince = Math.floor(
      (now.getTime() - completedDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysSince >= (apt.reminderDays || 0)) {
      const recentReminder = await prisma.notification.findFirst({
        where: {
          appointmentId: apt.id,
          type: "reminder",
          createdAt: { gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) },
        },
      });

      if (!recentReminder) {
        await queueNotification(
          apt.customerPhone,
          reminderMessage(
            apt.customerName,
            apt.service.name,
            apt.salon.name,
            apt.reminderNote
          ),
          "reminder",
          apt.id
        );
        remindersSent++;
      }
    }
  }

  const expired = await prisma.appointment.findMany({
    where: {
      status: "PENDING_PAYMENT",
      createdAt: { lt: new Date(now.getTime() - 15 * 60 * 1000) },
    },
  });

  for (const apt of expired) {
    await prisma.appointment.update({
      where: { id: apt.id },
      data: { status: "CANCELLED", cancelledBy: "system" },
    });
    expiredCancelled++;
  }

  return NextResponse.json({
    ok: true,
    remindersSent,
    expiredCancelled,
  });
}
