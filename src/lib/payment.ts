import type { Salon, Service } from "@/generated/prisma/client";

export function calculatePrepayAmount(
  salon: Pick<Salon, "prepayEnabled" | "prepayAmount" | "prepayPercent">,
  service: Pick<Service, "price">
): number {
  if (!salon.prepayEnabled) return 0;

  if (salon.prepayAmount && salon.prepayAmount > 0) {
    return salon.prepayAmount;
  }

  if (salon.prepayPercent && service.price) {
    return Math.round((service.price * salon.prepayPercent) / 100);
  }

  return salon.prepayAmount || 500000;
}

export function getAppBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}
