const ZARINPAL_API =
  process.env.ZARINPAL_SANDBOX === "true"
    ? "https://sandbox.zarinpal.com/pg/v4/payment"
    : "https://payment.zarinpal.com/pg/v4/payment";

const ZARINPAL_GATEWAY =
  process.env.ZARINPAL_SANDBOX === "true"
    ? "https://sandbox.zarinpal.com/pg/StartPay"
    : "https://www.zarinpal.com/pg/StartPay";

interface ZarinpalResponse {
  data?: {
    code: number;
    message: string;
    authority?: string;
    fee_type?: string;
    fee?: number;
    ref_id?: number;
  };
  errors?: { code: number; message: string }[];
}

export async function requestPayment(
  amount: number,
  description: string,
  callbackUrl: string,
  metadata?: { mobile?: string; email?: string }
): Promise<{ authority: string; url: string }> {
  const merchantId = process.env.ZARINPAL_MERCHANT_ID;
  if (!merchantId) {
    throw new Error("ZARINPAL_MERCHANT_ID is not configured");
  }

  const res = await fetch(`${ZARINPAL_API}/request.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      merchant_id: merchantId,
      amount,
      callback_url: callbackUrl,
      description,
      metadata,
    }),
  });

  const data: ZarinpalResponse = await res.json();

  if (data.data?.code !== 100 || !data.data.authority) {
    throw new Error(data.errors?.[0]?.message || data.data?.message || "خطا در ایجاد پرداخت");
  }

  return {
    authority: data.data.authority,
    url: `${ZARINPAL_GATEWAY}/${data.data.authority}`,
  };
}

export async function verifyPayment(
  authority: string,
  amount: number
): Promise<{ refId: string; success: boolean }> {
  const merchantId = process.env.ZARINPAL_MERCHANT_ID;
  if (!merchantId) {
    throw new Error("ZARINPAL_MERCHANT_ID is not configured");
  }

  const res = await fetch(`${ZARINPAL_API}/verify.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      merchant_id: merchantId,
      amount,
      authority,
    }),
  });

  const data: ZarinpalResponse = await res.json();
  const code = data.data?.code;

  if (code === 100 || code === 101) {
    return {
      refId: String(data.data?.ref_id || ""),
      success: true,
    };
  }

  return { refId: "", success: false };
}
