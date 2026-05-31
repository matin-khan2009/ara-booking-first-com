"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { toJalaliLong } from "@/lib/jalali";
import { LogOut } from "lucide-react";

interface Appointment {
  id: string;
  trackingCode: string;
  date: string;
  time: string;
  status: string;
  service: { name: string };
  salon: { name: string; slug: string };
}

export function CustomerDashboard({
  userName,
  appointments,
}: {
  userName: string;
  appointments: Appointment[];
}) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  }

  const upcoming = appointments.filter((a) => a.status === "CONFIRMED");
  const past = appointments.filter((a) => a.status !== "CONFIRMED");

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">سلام {userName} 👋</h1>
          <p className="text-sm text-muted-foreground">رزروهای شما</p>
        </div>
        <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2">
          <LogOut className="h-4 w-4" />
          خروج
        </Button>
      </div>

      <section className="mb-8">
        <h2 className="mb-4 text-lg font-bold">نوبت‌های آینده</h2>
        {upcoming.length === 0 ? (
          <Card>
            <p className="text-muted-foreground">نوبت فعالی ندارید.</p>
            <Link href="/salons" className="mt-3 inline-block">
              <Button size="sm">رزرو نوبت</Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-3">
            {upcoming.map((apt) => (
              <Card key={apt.id} className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-semibold">{apt.salon.name}</p>
                  <p className="text-sm text-muted-foreground">{apt.service.name}</p>
                  <p className="text-sm">
                    {toJalaliLong(apt.date)} — {apt.time}
                  </p>
                </div>
                <span className="font-mono text-sm text-gold">{apt.trackingCode}</span>
              </Card>
            ))}
          </div>
        )}
      </section>

      {past.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-bold">سوابق</h2>
          <div className="space-y-3">
            {past.map((apt) => (
              <Card key={apt.id} className="opacity-75">
                <p className="font-medium">{apt.salon.name} — {apt.service.name}</p>
                <p className="text-sm text-muted-foreground">
                  {toJalaliLong(apt.date)} — {apt.status === "CANCELLED" ? "لغو شده" : "انجام شده"}
                </p>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
