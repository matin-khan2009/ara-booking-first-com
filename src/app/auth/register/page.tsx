"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const roleLabels: Record<string, string> = {
  customer: "مشتری",
  salon: "سالن",
  stylist: "آرایشگر",
};

const roleMap: Record<string, string> = {
  customer: "CUSTOMER",
  salon: "SALON_ADMIN",
  stylist: "STYLIST",
};

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const roleParam = searchParams.get("role") || "customer";

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    salonName: "",
    isBarbershop: false,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        role: roleMap[roleParam],
        email: form.email || undefined,
        phone: form.phone || undefined,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "خطا در ثبت‌نام");
      return;
    }

    if (data.user.role === "SALON_ADMIN") router.push("/dashboard/salon");
    else if (data.user.role === "STYLIST") router.push("/dashboard/stylist");
    else router.push("/dashboard/customer");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <Card>
        <h1 className="mb-2 text-2xl font-bold">
          ثبت‌نام {roleLabels[roleParam]}
        </h1>
        <p className="mb-6 text-sm text-muted-foreground">
          حساب جدید بسازید
        </p>

        <div className="mb-6 flex gap-2">
          {Object.entries(roleLabels).map(([key, label]) => (
            <Link
              key={key}
              href={`/auth/register?role=${key}`}
              className={`flex-1 rounded-lg border py-2 text-center text-sm transition ${
                roleParam === key
                  ? "border-gold bg-gold/10 text-gold"
                  : "border-gold/20 hover:border-gold/40"
              }`}
            >
              {label}
            </Link>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm">نام</label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm">موبایل</label>
            <Input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="09123456789"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm">ایمیل (اختیاری)</label>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          {roleParam === "salon" && (
            <>
              <div>
                <label className="mb-1 block text-sm">نام سالن</label>
                <Input
                  value={form.salonName}
                  onChange={(e) =>
                    setForm({ ...form, salonName: e.target.value })
                  }
                  required
                />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isBarbershop}
                  onChange={(e) =>
                    setForm({ ...form, isBarbershop: e.target.checked })
                  }
                />
                این یک آرایشگاه (مردانه) است
              </label>
            </>
          )}
          <div>
            <label className="mb-1 block text-sm">رمز عبور</label>
            <Input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              minLength={6}
            />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "در حال ثبت..." : "ثبت‌نام"}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          قبلاً ثبت‌نام کرده‌اید؟{" "}
          <Link href={`/auth/login?role=${roleParam}`} className="text-gold">
            ورود
          </Link>
        </p>
      </Card>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
