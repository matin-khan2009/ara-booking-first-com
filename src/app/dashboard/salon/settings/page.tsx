import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SalonSettingsForm } from "@/components/dashboard/SalonSettingsForm";

export default async function SalonSettingsPage() {
  const session = await getSession();
  if (!session || session.role !== "SALON_ADMIN") {
    redirect("/auth/login?role=salon");
  }

  const salon = await prisma.salon.findUnique({
    where: { ownerId: session.userId },
  });

  if (!salon) redirect("/auth/register?role=salon");

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <SalonSettingsForm salon={salon} />
    </div>
  );
}
