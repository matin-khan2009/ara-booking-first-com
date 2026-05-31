import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateAvailableSlots } from "@/lib/slots";
import { getDayOfWeekFromISO } from "@/lib/jalali";

export async function GET(req: NextRequest) {
  const salonId = req.nextUrl.searchParams.get("salonId");
  const stylistId = req.nextUrl.searchParams.get("stylistId");
  const date = req.nextUrl.searchParams.get("date");
  const serviceId = req.nextUrl.searchParams.get("serviceId");

  if (!salonId || !date) {
    return NextResponse.json(
      { error: "salonId و date الزامی است" },
      { status: 400 }
    );
  }

  const salon = await prisma.salon.findUnique({ where: { id: salonId } });
  if (!salon) {
    return NextResponse.json({ error: "سالن یافت نشد" }, { status: 404 });
  }

  let slotDuration = salon.slotDuration;
  if (serviceId) {
    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    if (service) slotDuration = service.duration;
  }

  const dayOfWeek = getDayOfWeekFromISO(date);

  let workingHour = stylistId
    ? await prisma.workingHours.findFirst({
        where: { stylistId, dayOfWeek },
      })
    : null;

  if (!workingHour) {
    workingHour = await prisma.workingHours.findFirst({
      where: { salonId, stylistId: null, dayOfWeek },
    });
  }

  const booked = await prisma.appointment.findMany({
    where: {
      salonId,
      date,
      status: { in: ["CONFIRMED", "PENDING_PAYMENT"] },
      ...(stylistId ? { stylistId } : {}),
    },
    select: { time: true },
  });

  const slots = generateAvailableSlots(
    workingHour,
    slotDuration,
    booked.map((b) => b.time)
  );

  return NextResponse.json({ slots, isClosed: !workingHour || workingHour.isClosed });
}
