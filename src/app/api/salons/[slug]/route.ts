import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { z } from "zod";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const salon = await prisma.salon.findUnique({
    where: { slug },
    include: {
      services: { where: { isActive: true } },
      stylists: {
        where: { isActive: true },
        include: {
          user: { select: { name: true, avatar: true, phone: true } },
          services: { include: { service: true } },
        },
      },
      workingHours: { orderBy: { dayOfWeek: "asc" } },
      posts: { orderBy: { createdAt: "desc" }, take: 6 },
      stories: {
        where: { expiresAt: { gt: new Date() } },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!salon) {
    return NextResponse.json({ error: "سالن یافت نشد" }, { status: 404 });
  }

  return NextResponse.json(salon);
}

const updateSchema = z.object({
  slotDuration: z.number().min(15).max(480).optional(),
  prepayEnabled: z.boolean().optional(),
  prepayAmount: z.number().nullable().optional(),
  prepayPercent: z.number().nullable().optional(),
  description: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  managerName: z.string().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "SALON_ADMIN") {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }

  const { slug } = await params;
  const salon = await prisma.salon.findUnique({ where: { slug } });

  if (!salon || salon.ownerId !== session.userId) {
    return NextResponse.json({ error: "سالن یافت نشد" }, { status: 404 });
  }

  const body = updateSchema.parse(await req.json());

  const updated = await prisma.salon.update({
    where: { id: salon.id },
    data: body,
  });

  return NextResponse.json(updated);
}
