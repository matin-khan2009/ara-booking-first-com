import Link from "next/link";
import { Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-gold/15 bg-cream/50 dark:bg-surface/50">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-3">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-gold" />
            <span className="text-lg font-bold">نوبینو</span>
          </div>
          <p className="text-sm leading-7 text-muted-foreground">
            پلتفرم لوکس رزرو آنلاین سالن‌های زیبایی. رزرو سریع، مدیریت حرفه‌ای،
            تجربه‌ای مدرن.
          </p>
        </div>
        <div>
          <h4 className="mb-3 font-semibold">دسترسی سریع</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <Link href="/salons" className="hover:text-gold">
                سالن‌ها
              </Link>
            </li>
            <li>
              <Link href="/services" className="hover:text-gold">
                خدمات
              </Link>
            </li>
            <li>
              <Link href="/auth/login" className="hover:text-gold">
                ورود
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-semibold">پنل‌ها</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <Link href="/auth/login?role=customer" className="hover:text-gold">
                ورود مشتری
              </Link>
            </li>
            <li>
              <Link href="/auth/login?role=salon" className="hover:text-gold">
                ورود سالن
              </Link>
            </li>
            <li>
              <Link href="/auth/login?role=stylist" className="hover:text-gold">
                ورود آرایشگر
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gold/10 py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} نوبینو — تمامی حقوق محفوظ است
      </div>
    </footer>
  );
}
