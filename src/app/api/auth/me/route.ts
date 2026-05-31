import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ user: null });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      role: true,
      phone: true,
      email: true,
      salon: { select: { id: true, slug: true, name: true, isBarbershop: true } },
      stylist: { select: { id: true, salonId: true } },
    },
  });

  return NextResponse.json({ user });
}
