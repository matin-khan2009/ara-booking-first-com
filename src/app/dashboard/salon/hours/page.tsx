import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { WorkingHoursForm } from "@/components/dashboard/WorkingHoursForm";

export default async function WorkingHoursPage() {
  const session = await getSession();
  if (!session || session.role !== "SALON_ADMIN") {
    redirect("/auth/login?role=salon");
  }

  const salon = await prisma.salon.findUnique({
    where: { ownerId: session.userId },
    include: { workingHours: { orderBy: { dayOfWeek: "asc" } } },
  });

  if (!salon) redirect("/auth/register?role=salon");

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <WorkingHoursForm
        salonId={salon.id}
        salonSlug={salon.slug}
        initialHours={salon.workingHours}
        slotDuration={salon.slotDuration}
      />
    </div>
  );
}
