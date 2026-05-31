"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function HeroSection() {
  return (
    <section className="relative min-h-[85vh] overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-bl from-[#1a1510] via-[#0f1115] to-[#0a0a0a]" />
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1920&q=80')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-black/40" />

      <div className="absolute inset-0 opacity-30">
        <div className="absolute -left-20 top-20 h-96 w-96 rounded-full bg-gold/30 blur-[100px]" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-gold/20 blur-[80px]" />
      </div>

      <div className="relative mx-auto flex min-h-[85vh] max-w-7xl flex-col justify-center px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="max-w-2xl"
        >
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-1.5 text-sm text-gold backdrop-blur-sm">
            <Sparkles className="h-4 w-4" />
            پلتفرم لوکس BeautyTech ایرانی
          </span>

          <h1 className="mb-6 text-4xl font-bold leading-tight text-white md:text-6xl">
            زیبایی را
            <span className="block text-gold">آنلاین رزرو کنید</span>
          </h1>

          <p className="mb-10 max-w-lg text-lg leading-8 text-white/75">
            بهترین سالن‌های زیبایی شهر را پیدا کنید، نمونه‌کار ببینید،
            آرایشگر انتخاب کنید و با چند کلیک نوبت بگیرید.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link href="/salons">
              <Button size="lg" className="gap-2 shadow-gold">
                <Calendar className="h-5 w-5" />
                رزرو نوبت
              </Button>
            </Link>
            <Link href="/salons">
              <Button
                variant="outline"
                size="lg"
                className="gap-2 border-white/30 text-white hover:bg-white/10"
              >
                مشاهده سالن‌ها
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
          </div>

          <div className="mt-12 flex gap-8 text-white/60">
            <div>
              <p className="text-2xl font-bold text-gold">+۵۰</p>
              <p className="text-sm">سالن فعال</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gold">+۱۰K</p>
              <p className="text-sm">رزرو موفق</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gold">۴.۹</p>
              <p className="text-sm">رضایت کاربران</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
