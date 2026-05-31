import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("fa-IR").format(amount) + " تومان";
}

export function generateTrackingCode(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `NB-${num}`;
}

export const PERSIAN_DAYS = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنج‌شنبه",
  "جمعه",
];

export const SERVICE_ICONS: Record<string, string> = {
  "کوتاهی مو": "✂️",
  "رنگ مو": "🎨",
  "کاشت ناخن": "💅",
  "اصلاح صورت": "🪒",
  "پاکسازی پوست": "🧴",
  "میکاپ": "💄",
  "ماساژ": "💆",
  "فید و پیرایش": "👑",
};
