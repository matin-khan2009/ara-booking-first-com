"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

function PaymentResultContent() {
  const params = useSearchParams();
  const status = params.get("status");
  const code = params.get("code");
  const ref = params.get("ref");
  const success = status === "success";

  return (
    <Card className="mx-auto max-w-lg text-center">
      {success ? (
        <CheckCircle className="mx-auto mb-4 h-16 w-16 text-green-500" />
      ) : (
        <XCircle className="mx-auto mb-4 h-16 w-16 text-red-500" />
      )}
      <h1 className="mb-2 text-2xl font-bold">
        {success ? "پرداخت موفق" : "پرداخت ناموفق"}
      </h1>
      <p className="mb-4 text-muted-foreground">
        {success
          ? "بیعانه شما با موفقیت پرداخت شد و نوبت تأیید گردید."
          : "پرداخت انجام نشد. نوبت شما ثبت نشده است."}
      </p>
      {code && (
        <p className="mb-2 font-mono text-gold">کد پیگیری: {code}</p>
      )}
      {ref && (
        <p className="mb-4 text-sm text-muted-foreground">
          شماره مرجع: {ref}
        </p>
      )}
      <Link href="/">
        <Button>بازگشت به خانه</Button>
      </Link>
    </Card>
  );
}

export default function PaymentResultPage() {
  return (
    <div className="px-4 py-16">
      <Suspense>
        <PaymentResultContent />
      </Suspense>
    </div>
  );
}
