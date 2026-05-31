import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const salons = await prisma.salon.findMany({
    where: { isApproved: true },
    orderBy: { rating: "desc" },
    include: {
      services: { where: { isActive: true }, take: 3 },
      stylists: {
        where: { isActive: true },
        include: { user: { select: { name: true, avatar: true } } },
        take: 4,
      },
    },
  });

  return NextResponse.json(salons);
}
