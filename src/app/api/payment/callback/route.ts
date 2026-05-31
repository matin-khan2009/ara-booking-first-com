import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPayment } from "@/lib/zarinpal";
import { getAppBaseUrl } from "@/lib/payment";
import { queueNotification } from "@/lib/notifications";
import { appointmentConfirmMessage } from "@/lib/sms";
import { toJalali } from "@/lib/jalali";

export async function GET(req: NextRequest) {
  const authority = req.nextUrl.searchParams.get("Authority");
  const status = req.nextUrl.searchParams.get("Status");
  const baseUrl = getAppBaseUrl();

  if (!authority || status !== "OK") {
    return NextResponse.redirect(
      `${baseUrl}/payment/result?status=failed`
    );
  }

  const payment = await prisma.payment.findUnique({
    where: { authority },
    include: {
      appointment: {
        include: { salon: true, service: true },
      },
    },
  });

  if (!payment) {
    return NextResponse.redirect(
      `${baseUrl}/payment/result?status=failed`
    );
  }

  const result = await verifyPayment(authority, payment.amount);

  if (!result.success) {
    await prisma.appointment.update({
      where: { id: payment.appointmentId },
      data: { status: "CANCELLED", paymentStatus: "PENDING", cancelledBy: "system" },
    });
    await prisma.payment.update({
      where: { id: payment.id },
      data: { status: "failed" },
    });

    return NextResponse.redirect(
      `${baseUrl}/payment/result?status=failed&code=${payment.appointment.trackingCode}`
    );
  }

  await prisma.$transaction([
    prisma.payment.update({
      where: { id: payment.id },
      data: { status: "paid", refId: result.refId },
    }),
    prisma.appointment.update({
      where: { id: payment.appointmentId },
      data: { status: "CONFIRMED", paymentStatus: "PAID" },
    }),
  ]);

  const apt = payment.appointment;
  await queueNotification(
    apt.customerPhone,
    appointmentConfirmMessage(
      apt.salon.name,
      toJalali(apt.date),
      apt.time,
      apt.trackingCode
    ),
    "appointment_confirm",
    apt.id
  );

  return NextResponse.redirect(
    `${baseUrl}/payment/result?status=success&code=${apt.trackingCode}&ref=${result.refId}`
  );
}
