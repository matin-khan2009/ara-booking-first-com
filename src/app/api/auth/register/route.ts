import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession, hashPassword, setSessionCookie } from "@/lib/auth";

const registerSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(10).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6),
  role: z.enum(["CUSTOMER", "SALON_ADMIN", "STYLIST"]).default("CUSTOMER"),
  salonName: z.string().optional(),
  isBarbershop: z.boolean().optional(),
});

function slugify(name: string): string {
  return name
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\u0600-\u06FFa-zA-Z0-9-]/g, "")
    .toLowerCase() + "-" + Date.now().toString(36);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = registerSchema.parse(body);

    if (!data.phone && !data.email) {
      return NextResponse.json(
        { error: "شماره موبایل یا ایمیل الزامی است" },
        { status: 400 }
      );
    }

    if (data.role === "SALON_ADMIN" && !data.salonName) {
      return NextResponse.json(
        { error: "نام سالن الزامی است" },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          ...(data.phone ? [{ phone: data.phone }] : []),
          ...(data.email ? [{ email: data.email }] : []),
        ],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "این شماره یا ایمیل قبلاً ثبت شده" },
        { status: 409 }
      );
    }

    const hashed = await hashPassword(data.password);

    const user = await prisma.user.create({
      data: {
        name: data.name,
        phone: data.phone,
        email: data.email,
        password: hashed,
        role: data.role,
        ...(data.role === "SALON_ADMIN"
          ? {
              salon: {
                create: {
                  name: data.salonName!,
                  slug: slugify(data.salonName!),
                  isBarbershop: data.isBarbershop ?? false,
                  workingHours: {
                    create: Array.from({ length: 7 }, (_, dayOfWeek) => ({
                      dayOfWeek,
                      startTime: "09:00",
                      endTime: "21:00",
                      breakStart: "13:00",
                      breakEnd: "14:00",
                      isClosed: dayOfWeek === 6,
                    })),
                  },
                },
              },
            }
          : {}),
        ...(data.role === "STYLIST"
          ? {
              stylist: {
                create: {
                  specialty: "آرایشگر",
                },
              },
            }
          : {}),
      },
    });

    const token = await createSession({
      userId: user.id,
      role: user.role,
      name: user.name,
    });

    await setSessionCookie(token);

    return NextResponse.json({
      user: { id: user.id, name: user.name, role: user.role },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "داده‌های ورودی نامعتبر" }, { status: 400 });
    }
    console.error(error);
    return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
  }
}
