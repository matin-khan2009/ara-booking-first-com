"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

export function SalonSettingsForm({
  salon,
}: {
  salon: {
    slug: string;
    prepayEnabled: boolean;
    prepayAmount: number | null;
    prepayPercent: number | null;
    description: string | null;
    address: string | null;
    phone: string | null;
    managerName: string | null;
  };
}) {
  const [form, setForm] = useState({
    prepayEnabled: salon.prepayEnabled,
    prepayAmount: salon.prepayAmount?.toString() || "",
    prepayPercent: salon.prepayPercent?.toString() || "",
    description: salon.description || "",
    address: salon.address || "",
    phone: salon.phone || "",
    managerName: salon.managerName || "",
  });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSaved(false);

    await fetch(`/api/salons/${salon.slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prepayEnabled: form.prepayEnabled,
        prepayAmount: form.prepayAmount ? Number(form.prepayAmount) : null,
        prepayPercent: form.prepayPercent ? Number(form.prepayPercent) : null,
        description: form.description,
        address: form.address,
        phone: form.phone,
        managerName: form.managerName,
      }),
    });

    setLoading(false);
    setSaved(true);
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">تنظیمات سالن</h1>
        <Link href="/dashboard/salon">
          <Button variant="outline" size="sm">
            بازگشت
          </Button>
        </Link>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <h2 className="mb-4 font-semibold">اطلاعات سالن</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm">نام مدیر</label>
              <Input
                value={form.managerName}
                onChange={(e) => setForm({ ...form, managerName: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm">تلفن</label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm">آدرس</label>
              <Input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm">توضیحات</label>
              <textarea
                className="w-full rounded-xl border border-gold/20 bg-white px-4 py-2.5 text-sm dark:bg-surface"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 font-semibold">بیعانه (فاز ۲)</h2>
          <label className="mb-4 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.prepayEnabled}
              onChange={(e) =>
                setForm({ ...form, prepayEnabled: e.target.checked })
              }
            />
            فعال‌سازی پیش‌پرداخت
          </label>
          {form.prepayEnabled && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm">مبلغ ثابت (تومان)</label>
                <Input
                  type="number"
                  value={form.prepayAmount}
                  onChange={(e) =>
                    setForm({ ...form, prepayAmount: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-sm">درصد</label>
                <Input
                  type="number"
                  min={1}
                  max={100}
                  value={form.prepayPercent}
                  onChange={(e) =>
                    setForm({ ...form, prepayPercent: e.target.value })
                  }
                />
              </div>
            </div>
          )}
          <p className="mt-2 text-xs text-muted-foreground">
            پس از فعال‌سازی، مشتریان هنگام رزرو به درگاه زرین‌پال هدایت می‌شوند.
          </p>
        </Card>

        <div className="flex items-center gap-4">
          <Button type="submit" disabled={loading}>
            {loading ? "در حال ذخیره..." : "ذخیره"}
          </Button>
          {saved && <span className="text-sm text-green-600">ذخیره شد ✓</span>}
        </div>
      </form>
    </div>
  );
}
