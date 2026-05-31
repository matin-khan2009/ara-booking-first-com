import Link from "next/link";
import { MapPin, Star, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";

export interface SalonCardData {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  address: string | null;
  rating: number;
  reviewCount: number;
  startingPrice: number | null;
  managerName: string | null;
}

export function SalonCard({ salon }: { salon: SalonCardData }) {
  return (
    <div className="group overflow-hidden rounded-2xl border border-gold/15 bg-white transition hover:border-gold/30 hover:shadow-xl hover:shadow-gold/5 dark:bg-surface">
      <div className="flex h-44 items-center justify-center bg-gradient-to-br from-gold/15 to-cream dark:from-gold/10 dark:to-surface">
        <span className="text-5xl">💇‍♀️</span>
      </div>
      <div className="p-5">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-lg font-bold group-hover:text-gold">{salon.name}</h3>
          <div className="flex items-center gap-1 text-sm text-gold">
            <Star className="h-4 w-4 fill-gold" />
            {salon.rating.toFixed(1)}
            <span className="text-muted-foreground">({salon.reviewCount})</span>
          </div>
        </div>
        {salon.address && (
          <p className="mb-2 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            {salon.address}
          </p>
        )}
        {salon.startingPrice && (
          <p className="mb-3 text-sm">
            از <span className="font-semibold text-gold">{formatPrice(salon.startingPrice)}</span>
          </p>
        )}
        <Link href={`/salons/${salon.slug}`}>
          <Button variant="outline" className="w-full gap-2" size="sm">
            اطلاعات بیشتر
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}

export function SalonGrid({ salons }: { salons: SalonCardData[] }) {
  if (salons.length === 0) {
    return (
      <p className="text-center text-muted-foreground">
        هنوز سالنی ثبت نشده است.
      </p>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {salons.map((salon) => (
        <SalonCard key={salon.id} salon={salon} />
      ))}
    </div>
  );
}
