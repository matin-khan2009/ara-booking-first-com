import { prisma } from "@/lib/prisma";
import { SalonGrid } from "@/components/home/SalonGrid";

export default async function SalonsPage() {
  const salons = await prisma.salon.findMany({
    where: { isApproved: true },
    orderBy: { rating: "desc" },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      address: true,
      rating: true,
      reviewCount: true,
      startingPrice: true,
      managerName: true,
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="mb-2 text-3xl font-bold">سالن‌های زیبایی</h1>
      <p className="mb-10 text-muted-foreground">
        سالن مورد نظر خود را انتخاب کنید و نوبت رزرو کنید
      </p>
      <SalonGrid salons={salons} />
    </div>
  );
}
