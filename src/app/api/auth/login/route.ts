import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  createSession,
  hashPassword,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";

const loginSchema = z.object({
  identifier: z.string().min(3),
  password: z.string().min(6),
  role: z
    .enum(["CUSTOMER", "SALON_ADMIN", "STYLIST"])
    .optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { identifier, password, role } = loginSchema.parse(body);

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ phone: identifier }, { email: identifier }],
        ...(role ? { role } : {}),
      },
    });

    if (!user || !(await verifyPassword(password, user.password))) {
      return NextResponse.json(
        { error: "اطلاعات ورود نادرست است" },
        { status: 401 }
      );
    }

    const token = await createSession({
      userId: user.id,
      role: user.role,
      name: user.name,
    });

    await setSessionCookie(token);

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "داده‌های ورودی نامعتبر" }, { status: 400 });
    }
    return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
  }
}
