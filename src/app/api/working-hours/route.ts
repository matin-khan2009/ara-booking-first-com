import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const hoursSchema = z.object({
  salonId: z.string(),
  hours: z.array(
    z.object({
      dayOfWeek: z.number().min(0).max(6),
      startTime: z.string(),
      endTime: z.string(),
      isClosed: z.boolean(),
      breakStart: z.string().nullable().optional(),
      breakEnd: z.string().nullable().optional(),
    })
  ),
});

export async function GET(req: NextRequest) {
  const salonId = req.nextUrl.searchParams.get("salonId");
  const stylistId = req.nextUrl.searchParams.get("stylistId");

  if (!salonId && !stylistId) {
    return NextResponse.json({ error: "شناسه سالن یا آرایشگر الزامی است" }, { status: 400 });
  }

  const hours = await prisma.workingHours.findMany({
    where: {
      ...(salonId ? { salonId } : {}),
      ...(stylistId ? { stylistId } : {}),
    },
    orderBy: { dayOfWeek: "asc" },
  });

  return NextResponse.json(hours);
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "SALON_ADMIN") {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }

  const body = hoursSchema.parse(await req.json());

  const salon = await prisma.salon.findUnique({ where: { id: body.salonId } });
  if (!salon || salon.ownerId !== session.userId) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }

  await prisma.$transaction([
    prisma.workingHours.deleteMany({ where: { salonId: body.salonId, stylistId: null } }),
    prisma.workingHours.createMany({
      data: body.hours.map((h) => ({
        salonId: body.salonId,
        dayOfWeek: h.dayOfWeek,
        startTime: h.startTime,
        endTime: h.endTime,
        isClosed: h.isClosed,
        breakStart: h.breakStart ?? null,
        breakEnd: h.breakEnd ?? null,
      })),
    }),
  ]);

  const updated = await prisma.workingHours.findMany({
    where: { salonId: body.salonId },
    orderBy: { dayOfWeek: "asc" },
  });

  return NextResponse.json(updated);
}
