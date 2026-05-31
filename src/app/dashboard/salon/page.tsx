import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SalonDashboard } from "@/components/dashboard/SalonDashboard";
import { getTodayISO } from "@/lib/jalali";

export default async function SalonDashboardPage() {
  const session = await getSession();
  if (!session || session.role !== "SALON_ADMIN") {
    redirect("/auth/login?role=salon");
  }

  const salon = await prisma.salon.findUnique({
    where: { ownerId: session.userId },
    include: {
      services: true,
      stylists: {
        include: {
          user: { select: { name: true } },
          services: { include: { service: true } },
        },
      },
      workingHours: { orderBy: { dayOfWeek: "asc" } },
    },
  });

  if (!salon) redirect("/auth/register?role=salon");

  const today = getTodayISO();

  const todayAppointments = await prisma.appointment.findMany({
    where: { salonId: salon.id, date: today },
    include: {
      service: true,
      stylist: { include: { user: { select: { name: true } } } },
    },
    orderBy: { time: "asc" },
  });

  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d.toISOString().split("T")[0];
  });

  const weekAppointments = await prisma.appointment.findMany({
    where: {
      salonId: salon.id,
      date: { in: weekDates },
      status: { in: ["CONFIRMED", "COMPLETED"] },
    },
    include: {
      service: true,
      stylist: { include: { user: { select: { name: true } } } },
    },
    orderBy: [{ date: "asc" }, { time: "asc" }],
  });

  const paidToday = await prisma.payment.count({
    where: {
      status: "paid",
      appointment: { salonId: salon.id, date: today },
    },
  });

  const incomeToday = await prisma.payment.aggregate({
    where: {
      status: "paid",
      appointment: { salonId: salon.id, date: today },
    },
    _sum: { amount: true },
  });

  const staffWithAppointments = new Set(
    todayAppointments.filter((a) => a.stylistId).map((a) => a.stylistId)
  ).size;

  return (
    <SalonDashboard
      salon={salon}
      stats={{
        paidCount: paidToday,
        incomeToday: incomeToday._sum.amount || 0,
        todayCount: todayAppointments.length,
        staffWithAppointments,
      }}
      todayAppointments={todayAppointments}
      weekAppointments={weekAppointments}
      weekDates={weekDates}
    />
  );
}
