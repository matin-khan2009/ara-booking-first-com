import { format, newDate } from "date-fns-jalali";

export function toJalali(date: Date | string, pattern = "yyyy/MM/dd"): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return format(d, pattern);
}

export function toJalaliLong(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return format(d, "EEEE d MMMM yyyy");
}

export function jalaliToGregorian(jy: number, jm: number, jd: number): Date {
  return newDate(jy, jm - 1, jd);
}

export function getTodayISO(): string {
  const now = new Date();
  return now.toISOString().split("T")[0];
}

export function addDaysISO(isoDate: string, days: number): string {
  const d = new Date(isoDate);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

export function getDayOfWeekFromISO(isoDate: string): number {
  const d = new Date(isoDate + "T12:00:00");
  const jsDay = d.getDay();
  return jsDay === 6 ? 0 : jsDay + 1;
}
