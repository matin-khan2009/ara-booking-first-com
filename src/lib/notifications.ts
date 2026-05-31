import { prisma } from "@/lib/prisma";
import { sendSms } from "@/lib/sms";

export async function queueNotification(
  phone: string,
  message: string,
  type: string,
  appointmentId?: string
) {
  const notification = await prisma.notification.create({
    data: { phone, message, type, appointmentId, status: "pending" },
  });

  const sent = await sendSms(phone, message);

  await prisma.notification.update({
    where: { id: notification.id },
    data: {
      status: sent ? "sent" : "failed",
      sentAt: sent ? new Date() : null,
    },
  });

  return sent;
}
