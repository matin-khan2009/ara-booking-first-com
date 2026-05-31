import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { BookingFlow } from "@/components/booking/BookingFlow";

export default async function BookPage({
  params,
}: {
  params: Promise<{ salonSlug: string }>;
}) {
  const { salonSlug } = await params;

  const salon = await prisma.salon.findUnique({
    where: { slug: salonSlug },
    include: {
      services: { where: { isActive: true } },
      stylists: {
        where: { isActive: true },
        include: { user: { select: { name: true } } },
      },
    },
  });

  if (!salon) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="mb-2 text-3xl font-bold">رزرو نوبت — {salon.name}</h1>
      <p className="mb-10 text-muted-foreground">
        خدمت، تاریخ و ساعت مورد نظر خود را انتخاب کنید
      </p>
      <BookingFlow salon={salon} />
    </div>
  );
}
