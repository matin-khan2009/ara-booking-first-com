import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CustomerDashboard } from "@/components/dashboard/CustomerDashboard";

export default async function CustomerDashboardPage() {
  const session = await getSession();
  if (!session) redirect("/auth/login?role=customer");

  const appointments = await prisma.appointment.findMany({
    where: { customerId: session.userId },
    include: {
      service: true,
      salon: { select: { name: true, slug: true } },
    },
    orderBy: [{ date: "desc" }, { time: "desc" }],
  });

  return (
    <CustomerDashboard
      userName={session.name}
      appointments={appointments}
    />
  );
}
