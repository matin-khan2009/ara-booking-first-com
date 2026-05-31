import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requestPayment } from "@/lib/zarinpal";
import { calculatePrepayAmount, getAppBaseUrl } from "@/lib/payment";

const schema = z.object({ appointmentId: z.string() });

export async function POST(req: NextRequest) {
  try {
    const { appointmentId } = schema.parse(await req.json());

    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: {
        service: true,
        salon: true,
        payment: true,
      },
    });

    if (!appointment) {
      return NextResponse.json({ error: "نوبت یافت نشد" }, { status: 404 });
    }

    if (!appointment.salon.prepayEnabled) {
      return NextResponse.json(
        { error: "پیش‌پرداخت برای این سالن فعال نیست" },
        { status: 400 }
      );
    }

    if (appointment.paymentStatus === "PAID") {
      return NextResponse.json({ error: "این نوبت قبلاً پرداخت شده" }, { status: 400 });
    }

    const amount = calculatePrepayAmount(appointment.salon, appointment.service);
    const callbackUrl = `${getAppBaseUrl()}/api/payment/callback`;

    const { authority, url } = await requestPayment(
      amount,
      `بیعانه رزرو ${appointment.salon.name} — ${appointment.service.name}`,
      callbackUrl,
      { mobile: appointment.customerPhone }
    );

    await prisma.payment.upsert({
      where: { appointmentId },
      create: {
        appointmentId,
        amount,
        authority,
        status: "pending",
      },
      update: {
        amount,
        authority,
        status: "pending",
      },
    });

    return NextResponse.json({ paymentUrl: url, amount, authority });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "خطا در ایجاد پرداخت" },
      { status: 500 }
    );
  }
}
