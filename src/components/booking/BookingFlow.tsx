"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { toJalaliLong, getTodayISO, addDaysISO } from "@/lib/jalali";
import { formatPrice } from "@/lib/utils";
import { CheckCircle, CreditCard } from "lucide-react";

interface Service {
  id: string;
  name: string;
  duration: number;
  price: number | null;
}

interface Stylist {
  id: string;
  specialty: string | null;
  user: { name: string };
}

interface Salon {
  id: string;
  name: string;
  slug: string;
  isBarbershop: boolean;
  prepayEnabled: boolean;
  prepayAmount: number | null;
  prepayPercent: number | null;
  services: Service[];
  stylists: Stylist[];
}

function calcPrepay(
  salon: Salon,
  service: Service | undefined
): number {
  if (!salon.prepayEnabled || !service) return 0;
  if (salon.prepayAmount) return salon.prepayAmount;
  if (salon.prepayPercent && service.price) {
    return Math.round((service.price * salon.prepayPercent) / 100);
  }
  return 500000;
}

export function BookingFlow({ salon }: { salon: Salon }) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [serviceId, setServiceId] = useState("");
  const [stylistId, setStylistId] = useState<string | null>(null);
  const [date, setDate] = useState(getTodayISO());
  const [time, setTime] = useState("");
  const [slots, setSlots] = useState<string[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    trackingCode: string;
    date: string;
    time: string;
    paid?: boolean;
  } | null>(null);

  const selectedService = salon.services.find((s) => s.id === serviceId);
  const prepayAmount = calcPrepay(salon, selectedService);
  const dates = Array.from({ length: 14 }, (_, i) => addDaysISO(getTodayISO(), i));

  useEffect(() => {
    if (!serviceId || !date) return;

    const params = new URLSearchParams({
      salonId: salon.id,
      date,
      serviceId,
    });
    if (stylistId) params.set("stylistId", stylistId);

    fetch(`/api/available-slots?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setSlots(data.slots || []);
        setTime("");
      });
  }, [salon.id, serviceId, stylistId, date]);

  async function submitBooking() {
    setLoading(true);
    setError("");

    const res = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        salonId: salon.id,
        serviceId,
        stylistId,
        date,
        time,
        customerName,
        customerPhone,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "خطا در رزرو");
      return;
    }

    if (data.requiresPayment) {
      setLoading(true);
      const payRes = await fetch("/api/payment/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appointmentId: data.id }),
      });
      const payData = await payRes.json();
      setLoading(false);

      if (!payRes.ok) {
        setError(payData.error || "خطا در اتصال به درگاه");
        return;
      }

      window.location.href = payData.paymentUrl;
      return;
    }

    setResult({
      trackingCode: data.trackingCode,
      date: data.date,
      time: data.time,
    });
    setStep(5);
  }

  if (result) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <CheckCircle className="mx-auto mb-4 h-16 w-16 text-gold" />
        <h2 className="mb-2 text-2xl font-bold">رزرو با موفقیت انجام شد!</h2>
        <p className="mb-1 text-muted-foreground">{salon.name}</p>
        <p className="mb-4">
          {toJalaliLong(result.date)} — ساعت {result.time}
        </p>
        <p className="mb-6 rounded-xl bg-gold/10 py-3 font-mono text-lg">
          کد پیگیری: {result.trackingCode}
        </p>
        <Button onClick={() => router.push(`/salons/${salon.slug}`)}>
          بازگشت به سالن
        </Button>
      </Card>
    );
  }

  const totalSteps = salon.prepayEnabled ? 4 : 4;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8 flex items-center justify-center gap-2">
        {Array.from({ length: totalSteps }, (_, i) => i + 1).map((s) => (
          <div
            key={s}
            className={`h-2 w-12 rounded-full transition ${
              step >= s ? "bg-gold" : "bg-gold/20"
            }`}
          />
        ))}
      </div>

      {salon.prepayEnabled && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-gold/20 bg-gold/5 px-4 py-3 text-sm">
          <CreditCard className="h-5 w-5 text-gold" />
          <span>
            بیعانه برای این سالن فعال است
            {prepayAmount > 0 && selectedService && (
              <> — مبلغ: {formatPrice(prepayAmount)}</>
            )}
          </span>
        </div>
      )}

      {step === 1 && (
        <Card>
          <h2 className="mb-4 text-xl font-bold">انتخاب خدمت</h2>
          <div className="space-y-2">
            {salon.services.map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  setServiceId(s.id);
                  setStep(2);
                }}
                className="flex w-full items-center justify-between rounded-xl border border-gold/20 p-4 text-right transition hover:border-gold hover:bg-gold/5"
              >
                <span className="font-medium">{s.name}</span>
                <span className="text-sm text-muted-foreground">
                  {s.duration} دقیقه
                  {s.price ? ` — ${formatPrice(s.price)}` : ""}
                </span>
              </button>
            ))}
          </div>
        </Card>
      )}

      {step === 2 && !salon.isBarbershop && salon.stylists.length > 0 && (
        <Card>
          <h2 className="mb-4 text-xl font-bold">انتخاب آرایشگر</h2>
          <button
            onClick={() => {
              setStylistId(null);
              setStep(3);
            }}
            className="mb-2 w-full rounded-xl border border-gold/20 p-4 text-right hover:border-gold"
          >
            هر آرایشگر آزاد
          </button>
          {salon.stylists.map((st) => (
            <button
              key={st.id}
              onClick={() => {
                setStylistId(st.id);
                setStep(3);
              }}
              className="mb-2 w-full rounded-xl border border-gold/20 p-4 text-right hover:border-gold"
            >
              {st.user.name} — {st.specialty}
            </button>
          ))}
          <Button variant="ghost" onClick={() => setStep(1)}>
            بازگشت
          </Button>
        </Card>
      )}

      {step === 2 && (salon.isBarbershop || salon.stylists.length === 0) && (
        <Card>
          <h2 className="mb-4 text-xl font-bold">انتخاب تاریخ</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {dates.map((d) => (
              <button
                key={d}
                onClick={() => {
                  setDate(d);
                  setStep(3);
                }}
                className="rounded-xl border border-gold/20 p-3 text-sm hover:border-gold"
              >
                {toJalaliLong(d)}
              </button>
            ))}
          </div>
          <Button variant="ghost" onClick={() => setStep(1)} className="mt-4">
            بازگشت
          </Button>
        </Card>
      )}

      {step === 3 && (
        <Card>
          <h2 className="mb-4 text-xl font-bold">انتخاب تاریخ</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {dates.map((d) => (
              <button
                key={d}
                onClick={() => setDate(d)}
                className={`rounded-xl border p-3 text-sm transition ${
                  date === d
                    ? "border-gold bg-gold/10"
                    : "border-gold/20 hover:border-gold"
                }`}
              >
                {toJalaliLong(d)}
              </button>
            ))}
          </div>
          <div className="mt-6">
            <h3 className="mb-3 font-semibold">انتخاب ساعت</h3>
            {slots.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                برای این روز زمان خالی وجود ندارد
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {slots.map((slot) => (
                  <button
                    key={slot}
                    onClick={() => {
                      setTime(slot);
                      setStep(4);
                    }}
                    className={`rounded-lg border py-2 text-sm transition ${
                      time === slot
                        ? "border-gold bg-gold/10"
                        : "border-gold/20 hover:border-gold"
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Button variant="ghost" onClick={() => setStep(2)} className="mt-4">
            بازگشت
          </Button>
        </Card>
      )}

      {step === 4 && (
        <Card>
          <h2 className="mb-4 text-xl font-bold">اطلاعات شما</h2>
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm">نام</label>
              <Input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm">موبایل</label>
              <Input
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="09123456789"
                required
              />
            </div>
            <p className="text-sm text-muted-foreground">
              {toJalaliLong(date)} — ساعت {time}
            </p>
            {salon.prepayEnabled && prepayAmount > 0 && (
              <div className="rounded-xl bg-gold/10 p-3 text-sm">
                مبلغ بیعانه: <strong>{formatPrice(prepayAmount)}</strong>
                <br />
                <span className="text-muted-foreground">
                  پس از تأیید، به درگاه زرین‌پال هدایت می‌شوید
                </span>
              </div>
            )}
            {error && <p className="text-sm text-red-500">{error}</p>}
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setStep(3)}>
                بازگشت
              </Button>
              <Button
                className="flex-1 gap-2"
                disabled={loading || !customerName || !customerPhone}
                onClick={submitBooking}
              >
                {loading ? (
                  "در حال پردازش..."
                ) : salon.prepayEnabled ? (
                  <>
                    <CreditCard className="h-4 w-4" />
                    پرداخت و رزرو
                  </>
                ) : (
                  "تأیید رزرو"
                )}
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
