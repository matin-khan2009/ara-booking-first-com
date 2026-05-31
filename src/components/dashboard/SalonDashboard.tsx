"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CreditCard,
  Users,
  Clock,
  Settings,
  LogOut,
  Plus,
} from "lucide-react";
import { Card, StatCard } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { toJalali, toJalaliLong } from "@/lib/jalali";
import { formatPrice, PERSIAN_DAYS } from "@/lib/utils";

interface Appointment {
  id: string;
  date: string;
  time: string;
  customerName: string;
  customerPhone: string;
  status: string;
  service: { name: string };
  stylist: { user: { name: string } } | null;
}

interface SalonDashboardProps {
  salon: {
    id: string;
    name: string;
    slug: string;
    isBarbershop: boolean;
    slotDuration: number;
    services: { id: string; name: string }[];
    stylists: {
      id: string;
      specialty: string | null;
      user: { name: string };
      services: { service: { name: string } }[];
    }[];
    workingHours: {
      id: string;
      dayOfWeek: number;
      startTime: string;
      endTime: string;
      isClosed: boolean;
      breakStart: string | null;
      breakEnd: string | null;
    }[];
  };
  stats: {
    paidCount: number;
    incomeToday: number;
    todayCount: number;
    staffWithAppointments: number;
  };
  todayAppointments: Appointment[];
  weekAppointments: Appointment[];
  weekDates: string[];
}

export function SalonDashboard({
  salon,
  stats,
  todayAppointments,
  weekAppointments,
  weekDates,
}: SalonDashboardProps) {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [manualForm, setManualForm] = useState({
    customerName: "",
    customerPhone: "",
    serviceId: salon.services[0]?.id || "",
    time: "10:00",
    isRegular: false,
    reminderDays: "",
    reminderNote: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const dateAppointments = weekAppointments.filter(
    (a) => a.date === selectedDate
  );

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  }

  async function handleManualBooking(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const res = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        salonId: salon.id,
        serviceId: manualForm.serviceId,
        date: selectedDate,
        time: manualForm.time,
        customerName: manualForm.customerName,
        customerPhone: manualForm.customerPhone,
        isRegular: manualForm.isRegular,
        reminderDays: manualForm.reminderDays
          ? Number(manualForm.reminderDays)
          : null,
        reminderNote: manualForm.reminderNote || null,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      setMessage(`نوبت ثبت شد — کد: ${data.trackingCode}`);
      setManualForm({
        ...manualForm,
        customerName: "",
        customerPhone: "",
        reminderNote: "",
      });
      router.refresh();
    } else {
      setMessage(data.error || "خطا");
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">پنل {salon.name}</h1>
          <p className="text-sm text-muted-foreground">مدیریت نوبت‌ها و پرسنل</p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/salon/hours">
            <Button variant="outline" size="sm" className="gap-2">
              <Clock className="h-4 w-4" />
              ساعات کاری
            </Button>
          </Link>
          <Link href="/dashboard/salon/settings">
            <Button variant="outline" size="sm" className="gap-2">
              <Settings className="h-4 w-4" />
              تنظیمات
            </Button>
          </Link>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2">
            <LogOut className="h-4 w-4" />
            خروج
          </Button>
        </div>
      </div>

      <div
        className={`mb-8 grid gap-4 ${
          salon.isBarbershop ? "sm:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4"
        }`}
      >
        <StatCard
          title="پرداخت‌های موفق امروز"
          value={stats.paidCount.toLocaleString("fa-IR")}
          icon={<CreditCard className="h-5 w-5" />}
        />
        <StatCard
          title="درآمد امروز"
          value={formatPrice(stats.incomeToday)}
          icon={<CreditCard className="h-5 w-5" />}
        />
        <StatCard
          title="قرارهای امروز"
          value={stats.todayCount.toLocaleString("fa-IR")}
          icon={<Calendar className="h-5 w-5" />}
        />
        {!salon.isBarbershop && (
          <StatCard
            title="پرسنل با نوبت امروز"
            value={stats.staffWithAppointments.toLocaleString("fa-IR")}
            icon={<Users className="h-5 w-5" />}
          />
        )}
      </div>

      {!salon.isBarbershop && salon.stylists.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-4 text-lg font-bold">پرسنل امروز</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {salon.stylists.map((st) => {
              const count = todayAppointments.filter(
                (a) => a.stylist?.user.name === st.user.name
              ).length;
              return (
                <Card key={st.id} className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gold/15 text-xl">
                    💇
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">{st.user.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {st.services.map((s) => s.service.name).join("، ") ||
                        st.specialty}
                    </p>
                  </div>
                  <span className="rounded-full bg-gold/10 px-3 py-1 text-sm text-gold">
                    {count} نوبت
                  </span>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      <section className="mb-8">
        <h2 className="mb-4 text-lg font-bold">تقویم هفتگی نوبت‌ها</h2>
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-sm">
            <thead>
              <tr className="border-b border-gold/15">
                <th className="p-3 text-right">تاریخ</th>
                <th className="p-3 text-right">ساعت</th>
                <th className="p-3 text-right">مشتری</th>
                <th className="p-3 text-right">خدمت</th>
                <th className="p-3 text-right">آرایشگر</th>
                <th className="p-3 text-right">وضعیت</th>
              </tr>
            </thead>
            <tbody>
              {weekAppointments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-muted-foreground">
                    نوبتی برای این هفته ثبت نشده
                  </td>
                </tr>
              ) : (
                weekAppointments.map((apt) => (
                  <tr key={apt.id} className="border-b border-gold/10">
                    <td className="p-3">{toJalali(apt.date)}</td>
                    <td className="p-3">{apt.time}</td>
                    <td className="p-3">
                      {apt.customerName}
                      <br />
                      <span className="text-xs text-muted-foreground">
                        {apt.customerPhone}
                      </span>
                    </td>
                    <td className="p-3">{apt.service.name}</td>
                    <td className="p-3">
                      {apt.stylist?.user.name || "—"}
                    </td>
                    <td className="p-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs ${
                          apt.status === "CONFIRMED"
                            ? "bg-green-100 text-green-700"
                            : apt.status === "CANCELLED"
                              ? "bg-red-100 text-red-700"
                              : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {apt.status === "CONFIRMED"
                          ? "تأیید شده"
                          : apt.status === "CANCELLED"
                            ? "لغو شده"
                            : "انجام شده"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Card>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
            <Plus className="h-5 w-5 text-gold" />
            ثبت نوبت دستی
          </h2>
          <form onSubmit={handleManualBooking} className="space-y-3">
            <div>
              <label className="mb-1 block text-sm">تاریخ</label>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                {toJalaliLong(selectedDate)}
              </p>
            </div>
            <div>
              <label className="mb-1 block text-sm">نام مشتری</label>
              <Input
                value={manualForm.customerName}
                onChange={(e) =>
                  setManualForm({ ...manualForm, customerName: e.target.value })
                }
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm">موبایل</label>
              <Input
                value={manualForm.customerPhone}
                onChange={(e) =>
                  setManualForm({ ...manualForm, customerPhone: e.target.value })
                }
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm">خدمت</label>
              <select
                className="w-full rounded-xl border border-gold/20 bg-white px-4 py-2.5 text-sm dark:bg-surface"
                value={manualForm.serviceId}
                onChange={(e) =>
                  setManualForm({ ...manualForm, serviceId: e.target.value })
                }
              >
                {salon.services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm">ساعت</label>
              <Input
                type="time"
                value={manualForm.time}
                onChange={(e) =>
                  setManualForm({ ...manualForm, time: e.target.value })
                }
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={manualForm.isRegular}
                onChange={(e) =>
                  setManualForm({ ...manualForm, isRegular: e.target.checked })
                }
              />
              مشتری ثابت (یادآوری ترمیم)
            </label>
            {manualForm.isRegular && (
              <>
                <div>
                  <label className="mb-1 block text-sm">
                    یادآوری هر چند روز؟
                  </label>
                  <Input
                    type="number"
                    min={1}
                    placeholder="مثلاً ۲۵ برای کاشت ناخن"
                    value={manualForm.reminderDays}
                    onChange={(e) =>
                      setManualForm({
                        ...manualForm,
                        reminderDays: e.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm">متن پیام یادآوری</label>
                  <Input
                    value={manualForm.reminderNote}
                    onChange={(e) =>
                      setManualForm({
                        ...manualForm,
                        reminderNote: e.target.value,
                      })
                    }
                    placeholder="متن سفارشی پیامک..."
                  />
                </div>
              </>
            )}
            {message && (
              <p className="text-sm text-gold">{message}</p>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "در حال ثبت..." : "ثبت نوبت"}
            </Button>
          </form>
        </Card>

        <Card>
          <h2 className="mb-4 text-lg font-bold">
            نوبت‌های {toJalaliLong(selectedDate)}
          </h2>
          {dateAppointments.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              نوبتی برای این روز ثبت نشده
            </p>
          ) : (
            <ul className="space-y-3">
              {dateAppointments.map((apt) => (
                <li
                  key={apt.id}
                  className="flex items-center justify-between rounded-xl border border-gold/15 p-3"
                >
                  <div>
                    <p className="font-medium">{apt.customerName}</p>
                    <p className="text-xs text-muted-foreground">
                      {apt.service.name}
                    </p>
                  </div>
                  <span className="text-gold">{apt.time}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
