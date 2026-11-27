"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, XCircle, AlertCircle, Loader2 } from "lucide-react";

export default function PaymentResult() {
  const searchParams = useSearchParams();
  const tran_id = searchParams.get("tran_id");
  const urlStatus = searchParams.get("status");

  const [loading, setLoading] = useState(true);
  const [paymentData, setPaymentData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchTransactionStatus() {
      if (!tran_id) {
        setLoading(false);
        setError("No transaction ID found in URL.");
        return;
      }

      try {
        const res = await fetch(`/api/payment/status/${tran_id}`);
        const data = await res.json();

        if (res.ok) {
          setPaymentData(data);
        } else {
          setError(data.message || "Failed to fetch transaction status.");
        }
      } catch (err) {
        setError("An error occurred while verifying the payment.");
      } finally {
        setLoading(false);
      }
    }

    fetchTransactionStatus();
  }, [tran_id]);

  // Determine status (fallback to URL status if DB lookup fails or is pending)
  const status = paymentData?.status || urlStatus || "UNKNOWN";
  const isSuccess = status === "SUCCESS" || status === "VALID";
  const isCancelled = status === "CANCELLED";

  // Clear local storage cart items once the payment is successfully completed
  useEffect(() => {
    if (isSuccess) {
      localStorage.removeItem("cart"); // Replace "cart" with your specific local storage key if different
    }
  }, [isSuccess]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
        <p className="text-sm font-medium text-zinc-600">Verifying your transaction...</p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto mt-16 p-8 bg-white border border-zinc-200 rounded-2xl shadow-sm text-center">
      {isSuccess && (
        <div className="flex flex-col items-center space-y-4">
          <CheckCircle2 className="w-16 h-16 text-emerald-500" />
          <h1 className="text-2xl font-bold text-zinc-900">Payment Successful!</h1>
          <p className="text-sm text-zinc-500">
            Your transaction has been verified and processed successfully.
          </p>
          {tran_id && (
            <div className="w-full bg-zinc-50 p-3 rounded-lg text-xs text-zinc-600 font-mono">
              Transaction ID: {tran_id}
            </div>
          )}
        </div>
      )}

      {isCancelled && (
        <div className="flex flex-col items-center space-y-4">
          <AlertCircle className="w-16 h-16 text-amber-500" />
          <h1 className="text-2xl font-bold text-zinc-900">Payment Cancelled</h1>
          <p className="text-sm text-zinc-500">
            You cancelled the payment process. No charges were made.
          </p>
        </div>
      )}

      {!isSuccess && !isCancelled && (
        <div className="flex flex-col items-center space-y-4">
          <XCircle className="w-16 h-16 text-rose-500" />
          <h1 className="text-2xl font-bold text-zinc-900">Payment Failed</h1>
          <p className="text-sm text-zinc-500">
            {error || "Something went wrong with your transaction. Please try again."}
          </p>
        </div>
      )}

      <div className="mt-8">
        <Link
          href="/dashboard"
          className="inline-block w-full py-2.5 px-4 bg-zinc-900 text-white text-sm font-medium rounded-xl hover:bg-zinc-800 transition"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}