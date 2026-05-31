import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { generateTrackingCode, formatPrice } from "@/lib/utils";
import { isSlotAvailable } from "@/lib/slots";
import { calculatePrepayAmount } from "@/lib/payment";

const createSchema = z.object({
  salonId: z.string(),
  serviceId: z.string(),
  stylistId: z.string().optional().nullable(),
  date: z.string(),
  time: z.string(),
  customerName: z.string().min(2),
  customerPhone: z.string().min(10),
  isRegular: z.boolean().optional(),
  reminderDays: z.number().optional().nullable(),
  reminderNote: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  const session = await getSession();
  const salonId = req.nextUrl.searchParams.get("salonId");
  const date = req.nextUrl.searchParams.get("date");
  const customerPhone = req.nextUrl.searchParams.get("customerPhone");

  const where: Record<string, unknown> = {};
  if (salonId) where.salonId = salonId;
  if (date) where.date = date;
  if (customerPhone) where.customerPhone = customerPhone;
  if (session?.role === "CUSTOMER") where.customerId = session.userId;

  const appointments = await prisma.appointment.findMany({
    where,
    include: {
      service: true,
      stylist: { include: { user: { select: { name: true } } } },
      salon: { select: { name: true, slug: true } },
    },
    orderBy: [{ date: "asc" }, { time: "asc" }],
  });

  return NextResponse.json(appointments);
}

export async function POST(req: NextRequest) {
  try {
    const body = createSchema.parse(await req.json());
    const session = await getSession();

    const existing = await prisma.appointment.findMany({
      where: {
        salonId: body.salonId,
        date: body.date,
        status: { in: ["CONFIRMED", "PENDING_PAYMENT"] },
        ...(body.stylistId ? { stylistId: body.stylistId } : {}),
      },
      select: { time: true },
    });

    if (!isSlotAvailable(body.time, existing.map((e) => e.time))) {
      return NextResponse.json(
        { error: "این زمان قبلاً رزرو شده است" },
        { status: 409 }
      );
    }

    const salon = await prisma.salon.findUnique({ where: { id: body.salonId } });
    if (!salon) {
      return NextResponse.json({ error: "سالن یافت نشد" }, { status: 404 });
    }

    const service = await prisma.service.findUnique({
      where: { id: body.serviceId },
    });
    if (!service) {
      return NextResponse.json({ error: "خدمت یافت نشد" }, { status: 404 });
    }

    const needsPayment = salon.prepayEnabled;
    const prepayAmount = needsPayment
      ? calculatePrepayAmount(salon, service)
      : 0;

    const appointment = await prisma.appointment.create({
      data: {
        trackingCode: generateTrackingCode(),
        salonId: body.salonId,
        serviceId: body.serviceId,
        stylistId: body.stylistId || null,
        customerId: session?.role === "CUSTOMER" ? session.userId : null,
        customerName: body.customerName,
        customerPhone: body.customerPhone,
        date: body.date,
        time: body.time,
        status: needsPayment ? "PENDING_PAYMENT" : "CONFIRMED",
        paymentStatus: needsPayment ? "PENDING" : "NOT_REQUIRED",
        isRegular: body.isRegular ?? false,
        reminderDays: body.reminderDays ?? null,
        reminderNote: body.reminderNote ?? null,
      },
      include: {
        service: true,
        salon: { select: { name: true, prepayEnabled: true } },
      },
    });

    if (needsPayment) {
      return NextResponse.json(
        {
          ...appointment,
          requiresPayment: true,
          prepayAmount,
        },
        { status: 201 }
      );
    }

    const { queueNotification } = await import("@/lib/notifications");
    const { appointmentConfirmMessage } = await import("@/lib/sms");
    const { toJalali } = await import("@/lib/jalali");

    await queueNotification(
      appointment.customerPhone,
      appointmentConfirmMessage(
        appointment.salon.name,
        toJalali(appointment.date),
        appointment.time,
        appointment.trackingCode
      ),
      "appointment_confirm",
      appointment.id
    );

    return NextResponse.json(appointment, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "داده‌های ورودی نامعتبر" }, { status: 400 });
    }
    console.error(error);
    return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
  }
}
