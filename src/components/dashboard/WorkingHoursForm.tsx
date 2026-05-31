"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { PERSIAN_DAYS } from "@/lib/utils";

interface WorkingHour {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isClosed: boolean;
  breakStart: string | null;
  breakEnd: string | null;
}

export function WorkingHoursForm({
  salonId,
  salonSlug,
  initialHours,
  slotDuration: initialSlot,
}: {
  salonId: string;
  salonSlug: string;
  initialHours: WorkingHour[];
  slotDuration: number;
}) {
  const [hours, setHours] = useState<WorkingHour[]>(
    initialHours.length
      ? initialHours
      : Array.from({ length: 7 }, (_, dayOfWeek) => ({
          dayOfWeek,
          startTime: "09:00",
          endTime: "21:00",
          isClosed: dayOfWeek === 6,
          breakStart: "13:00",
          breakEnd: "14:00",
        }))
  );
  const [slotDuration, setSlotDuration] = useState(initialSlot);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  function updateDay(index: number, field: keyof WorkingHour, value: string | boolean) {
    setHours((prev) =>
      prev.map((h, i) => (i === index ? { ...h, [field]: value } : h))
    );
  }

  async function handleSave() {
    setLoading(true);
    setSaved(false);

    await fetch("/api/working-hours", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ salonId, hours }),
    });

    await fetch(`/api/salons/${salonSlug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slotDuration }),
    }).catch(() => null);

    setLoading(false);
    setSaved(true);
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">تنظیم ساعات کاری</h1>
        <Link href="/dashboard/salon">
          <Button variant="outline" size="sm">
            بازگشت
          </Button>
        </Link>
      </div>

      <Card className="mb-6">
        <label className="mb-2 block text-sm font-medium">
          مدت هر نوبت (دقیقه)
        </label>
        <Input
          type="number"
          min={15}
          max={480}
          value={slotDuration}
          onChange={(e) => setSlotDuration(Number(e.target.value))}
          className="max-w-xs"
        />
      </Card>

      <div className="space-y-4">
        {hours.map((wh, index) => (
          <Card key={wh.dayOfWeek}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold">{PERSIAN_DAYS[wh.dayOfWeek]}</h3>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={wh.isClosed}
                  onChange={(e) => updateDay(index, "isClosed", e.target.checked)}
                />
                تعطیل
              </label>
            </div>
            {!wh.isClosed && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs">شروع</label>
                  <Input
                    type="time"
                    value={wh.startTime}
                    onChange={(e) => updateDay(index, "startTime", e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs">پایان</label>
                  <Input
                    type="time"
                    value={wh.endTime}
                    onChange={(e) => updateDay(index, "endTime", e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs">شروع استراحت</label>
                  <Input
                    type="time"
                    value={wh.breakStart || ""}
                    onChange={(e) => updateDay(index, "breakStart", e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs">پایان استراحت</label>
                  <Input
                    type="time"
                    value={wh.breakEnd || ""}
                    onChange={(e) => updateDay(index, "breakEnd", e.target.value)}
                  />
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>

      <div className="mt-6 flex items-center gap-4">
        <Button onClick={handleSave} disabled={loading}>
          {loading ? "در حال ذخیره..." : "ذخیره تغییرات"}
        </Button>
        {saved && <span className="text-sm text-green-600">ذخیره شد ✓</span>}
      </div>
    </div>
  );
}
