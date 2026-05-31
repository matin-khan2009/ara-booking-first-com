import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

import { queueNotification } from "@/lib/notifications";
import { appointmentCancelMessage } from "@/lib/sms";

const updateSchema = z.object({
  status: z.enum(["CONFIRMED", "CANCELLED", "COMPLETED", "PENDING_PAYMENT"]).optional(),
  cancelledBy: z.enum(["customer", "salon", "system"]).optional(),
  isRegular: z.boolean().optional(),
  reminderDays: z.number().nullable().optional(),
  reminderNote: z.string().nullable().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });
  }

  const { id } = await params;
  const body = updateSchema.parse(await req.json());

  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: { salon: true, payment: true },
  });

  if (!appointment) {
    return NextResponse.json({ error: "نوبت یافت نشد" }, { status: 404 });
  }

  const isOwner = appointment.salon.ownerId === session.userId;
  const isCustomer = appointment.customerId === session.userId;

  if (!isOwner && !isCustomer && session.role !== "PLATFORM_ADMIN") {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }

  let paymentStatus = appointment.paymentStatus;
  if (body.status === "CANCELLED") {
    if (body.cancelledBy === "salon" && appointment.paymentStatus === "PAID") {
      paymentStatus = "REFUNDED";
    } else if (body.cancelledBy === "customer" && appointment.paymentStatus === "PAID") {
      paymentStatus = "PAID";
    }
  }

  const updated = await prisma.appointment.update({
    where: { id },
    data: {
      status: body.status,
      cancelledBy: body.cancelledBy,
      paymentStatus,
      ...(body.isRegular !== undefined ? { isRegular: body.isRegular } : {}),
      ...(body.reminderDays !== undefined ? { reminderDays: body.reminderDays } : {}),
      ...(body.reminderNote !== undefined ? { reminderNote: body.reminderNote } : {}),
    },
    include: { salon: true },
  });

  if (body.status === "CANCELLED") {
    await queueNotification(
      appointment.customerPhone,
      appointmentCancelMessage(
        appointment.salon.name,
        appointment.trackingCode,
        paymentStatus === "REFUNDED"
      ),
      "cancellation",
      appointment.id
    );
  }

  return NextResponse.json(updated);
}
