import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui/Card";
import { toJalaliLong } from "@/lib/jalali";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { getTodayISO } from "@/lib/jalali";

export default async function StylistDashboardPage() {
  const session = await getSession();
  if (!session || session.role !== "STYLIST") {
    redirect("/auth/login?role=stylist");
  }

  const stylist = await prisma.stylist.findUnique({
    where: { userId: session.userId },
    include: {
      user: true,
      salon: { select: { name: true, isBarbershop: true } },
    },
  });

  if (!stylist) redirect("/auth/register?role=stylist");

  if (stylist.salon?.isBarbershop) {
    redirect("/dashboard/salon");
  }

  const today = getTodayISO();

  const appointments = await prisma.appointment.findMany({
    where: { stylistId: stylist.id, date: { gte: today } },
    include: { service: true, salon: { select: { name: true } } },
    orderBy: [{ date: "asc" }, { time: "asc" }],
    take: 20,
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold">پنل {stylist.user.name}</h1>
      <p className="mb-8 text-sm text-muted-foreground">
        {stylist.salon?.name || "آرایشگر مستقل"} — {stylist.specialty}
      </p>

      <h2 className="mb-4 text-lg font-bold">نوبت‌های من</h2>
      {appointments.length === 0 ? (
        <Card>
          <p className="text-muted-foreground">نوبتی ثبت نشده است.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {appointments.map((apt) => (
            <Card key={apt.id}>
              <div className="flex justify-between">
                <div>
                  <p className="font-semibold">{apt.customerName}</p>
                  <p className="text-sm text-muted-foreground">
                    {apt.service.name} — {apt.salon.name}
                  </p>
                  <p className="text-sm">
                    {toJalaliLong(apt.date)} — {apt.time}
                  </p>
                </div>
                <span className="text-sm text-gold">{apt.customerPhone}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Link href="/auth/login" className="mt-6 inline-block">
        <Button variant="outline" size="sm">
          خروج
        </Button>
      </Link>
    </div>
  );
}
