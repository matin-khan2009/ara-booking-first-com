import { HeroSection } from "@/components/home/HeroSection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { SalonGrid } from "@/components/home/SalonGrid";
import { StoriesSection } from "@/components/home/StoriesSection";
import { PortfolioGallery } from "@/components/home/PortfolioGallery";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ArrowLeft } from "lucide-react";

export default async function HomePage() {
  const [salons, stories, portfolio] = await Promise.all([
    prisma.salon.findMany({
      where: { isApproved: true },
      take: 6,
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
    }),
    prisma.story.findMany({
      where: { expiresAt: { gt: new Date() } },
      take: 12,
      orderBy: { createdAt: "desc" },
      include: { salon: { select: { name: true, slug: true } } },
    }),
    prisma.portfolioItem.findMany({
      take: 9,
      orderBy: { createdAt: "desc" },
      include: { salon: { select: { name: true } } },
    }),
  ]);

  return (
    <>
      <HeroSection />
      <StoriesSection stories={stories} />
      <ServicesSection />
      <section className="bg-cream/40 py-16 dark:bg-surface/30">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <h2 className="mb-2 text-3xl font-bold">سالن‌های برتر</h2>
              <p className="text-muted-foreground">
                بهترین سالن‌های زیبایی شهر را کشف کنید
              </p>
            </div>
            <Link href="/salons" className="hidden md:block">
              <Button variant="outline" className="gap-2">
                همه سالن‌ها
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <SalonGrid salons={salons} />
        </div>
      </section>
      <PortfolioGallery items={portfolio} />
    </>
  );
}
