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

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const roleParam = searchParams.get("role") || "customer";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        identifier,
        password,
        role: roleMap[roleParam],
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "خطا در ورود");
      return;
    }

    if (data.user.role === "SALON_ADMIN") router.push("/dashboard/salon");
    else if (data.user.role === "STYLIST") router.push("/dashboard/stylist");
    else router.push("/dashboard/customer");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <Card>
        <h1 className="mb-2 text-2xl font-bold">ورود {roleLabels[roleParam]}</h1>
        <p className="mb-6 text-sm text-muted-foreground">
          به نوبینو خوش آمدید
        </p>

        <div className="mb-6 flex gap-2">
          {Object.entries(roleLabels).map(([key, label]) => (
            <Link
              key={key}
              href={`/auth/login?role=${key}`}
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
            <label className="mb-1 block text-sm">موبایل یا ایمیل</label>
            <Input
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="09123456789"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm">رمز عبور</label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "در حال ورود..." : "ورود"}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          حساب ندارید؟{" "}
          <Link href={`/auth/register?role=${roleParam}`} className="text-gold">
            ثبت‌نام
          </Link>
        </p>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
