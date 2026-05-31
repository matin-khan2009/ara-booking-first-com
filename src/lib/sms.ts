const KAVENEGAR_API = "https://api.kavenegar.com/v1";

export async function sendSms(
  receptor: string,
  message: string
): Promise<boolean> {
  const apiKey = process.env.KAVENEGAR_API_KEY;

  if (!apiKey) {
    console.log("[SMS Mock]", receptor, message);
    return true;
  }

  const normalizedPhone = receptor.replace(/^0/, "");
  const url = `${KAVENEGAR_API}/${apiKey}/sms/send.json`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        receptor: normalizedPhone.startsWith("98")
          ? normalizedPhone
          : `0${normalizedPhone}`,
        message,
      }),
    });

    const data = await res.json();
    return data.return?.status === 200;
  } catch (error) {
    console.error("SMS send error:", error);
    return false;
  }
}

export function appointmentConfirmMessage(
  salonName: string,
  date: string,
  time: string,
  trackingCode: string
): string {
  return `نوبینو\nرزرو شما در ${salonName} تأیید شد.\nتاریخ: ${date} ساعت ${time}\nکد پیگیری: ${trackingCode}`;
}

export function reminderMessage(
  customerName: string,
  serviceName: string,
  salonName: string,
  customNote?: string | null
): string {
  const base = `${customerName} عزیز، وقت ترمیم ${serviceName} در ${salonName} رسیده است.`;
  return customNote ? `${base}\n${customNote}` : base;
}

export function appointmentCancelMessage(
  salonName: string,
  trackingCode: string,
  refunded: boolean
): string {
  const refundText = refunded
    ? "مبلغ بیعانه به حساب شما بازگردانده می‌شود."
    : "طبق قوانین، بیعانه قابل بازگشت نیست.";
  return `نوبینو\nنوبت ${trackingCode} در ${salonName} لغو شد.\n${refundText}`;
}
