import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { MapPin, Phone, Star, Calendar } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PERSIAN_DAYS, formatPrice } from "@/lib/utils";
import { StoriesSection } from "@/components/home/StoriesSection";
import { PortfolioGallery } from "@/components/home/PortfolioGallery";

export default async function SalonDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const salon = await prisma.salon.findUnique({
    where: { slug },
    include: {
      services: { where: { isActive: true } },
      stylists: {
        where: { isActive: true },
        include: { user: { select: { name: true, avatar: true } } },
      },
      workingHours: { orderBy: { dayOfWeek: "asc" } },
      stories: {
        where: { expiresAt: { gt: new Date() } },
        orderBy: { createdAt: "desc" },
      },
      portfolioItems: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!salon) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-10 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-6 flex h-64 items-center justify-center rounded-3xl bg-gradient-to-br from-gold/20 to-cream dark:from-gold/10 dark:to-surface">
            <span className="text-7xl">💎</span>
          </div>
          <h1 className="mb-2 text-3xl font-bold">{salon.name}</h1>
          <div className="mb-4 flex items-center gap-2 text-gold">
            <Star className="h-5 w-5 fill-gold" />
            {salon.rating.toFixed(1)} ({salon.reviewCount} نظر)
          </div>
          {salon.description && (
            <p className="mb-6 leading-8 text-muted-foreground">
              {salon.description}
            </p>
          )}
          <div className="space-y-2 text-sm">
            {salon.managerName && (
              <p>
                <span className="font-semibold">مدیر سالن:</span>{" "}
                {salon.managerName}
              </p>
            )}
            {salon.address && (
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gold" />
                {salon.address}
              </p>
            )}
            {salon.phone && (
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-gold" />
                {salon.phone}
              </p>
            )}
          </div>
        </div>

        <Card className="h-fit">
          <h2 className="mb-4 text-lg font-bold">ساعات کاری</h2>
          <ul className="space-y-2 text-sm">
            {salon.workingHours.map((wh) => (
              <li key={wh.id} className="flex justify-between">
                <span>{PERSIAN_DAYS[wh.dayOfWeek]}</span>
                <span className="text-muted-foreground">
                  {wh.isClosed
                    ? "تعطیل"
                    : `${wh.startTime} - ${wh.endTime}${
                        wh.breakStart
                          ? ` (استراحت ${wh.breakStart}-${wh.breakEnd})`
                          : ""
                      }`}
                </span>
              </li>
            ))}
          </ul>
          <Link href={`/book/${salon.slug}`} className="mt-6 block">
            <Button className="w-full gap-2">
              <Calendar className="h-5 w-5" />
              رزرو نوبت
            </Button>
          </Link>
          {salon.prepayEnabled && (
            <p className="mt-3 text-center text-xs text-muted-foreground">
              بیعانه{" "}
              {salon.prepayAmount
                ? formatPrice(salon.prepayAmount)
                : `${salon.prepayPercent}%`}{" "}
              — پرداخت آنلاین
            </p>
          )}
        </Card>
      </div>

      {salon.stories.length > 0 && (
        <StoriesSection
          stories={salon.stories.map((s) => ({
            ...s,
            salon: { name: salon.name, slug: salon.slug },
          }))}
        />
      )}

      {salon.stylists.length > 0 && !salon.isBarbershop && (
        <section className="mb-12">
          <h2 className="mb-6 text-2xl font-bold">اعضای سالن</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {salon.stylists.map((stylist) => (
              <Card key={stylist.id} className="text-center">
                <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gold/15 text-2xl">
                  💇
                </div>
                <h3 className="font-semibold">{stylist.user.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {stylist.specialty}
                </p>
              </Card>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-6 text-2xl font-bold">خدمات</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {salon.services.map((service) => (
            <Card key={service.id}>
              <h3 className="font-semibold">{service.name}</h3>
              {service.description && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {service.description}
                </p>
              )}
              <div className="mt-3 flex items-center justify-between text-sm">
                <span>{service.duration} دقیقه</span>
                {service.price && (
                  <span className="font-semibold text-gold">
                    {service.price.toLocaleString("fa-IR")} تومان
                  </span>
                )}
              </div>
            </Card>
          ))}
        </div>
      </section>

      {salon.portfolioItems.length > 0 && (
        <PortfolioGallery
          items={salon.portfolioItems.map((p) => ({
            ...p,
            salon: { name: salon.name },
          }))}
        />
      )}
    </div>
  );
}
