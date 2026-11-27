"use client";

import { CreditCard, ShoppingBag, ArrowRight, Trash2, ShieldCheck, Hash } from "lucide-react";

const CheckOut = ({
  items = [],
  totalAmount = 0,
  onRemoveItem,
  onCheckout,
  loading = false,
}) => {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <div className="rounded-2xl border border-brand-border bg-brand-card p-8 shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-brand-border pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-dark text-white">
              <ShoppingBag size={22} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-brand-dark">
                Order Summary & Checkout
              </h1>
              <p className="text-sm text-brand-muted">
                Review your Polytechnic subjects before secure payment.
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600">
            <ShieldCheck size={14} /> Ready for Payment
          </span>
        </div>

        {/* Cart Items */}
        <div className="divide-y divide-brand-border py-6">
          {items.length === 0 ? (
            <div className="py-12 text-center">
              <ShoppingBag className="mx-auto h-12 w-12 text-brand-muted/40" />
              <p className="mt-3 text-base font-semibold text-brand-dark">
                Your cart is empty.
              </p>
            </div>
          ) : (
            items.map((item) => {
              const itemTotal = Number(item.price || 0) * Number(item.quantity || 1);

              return (
                <div
                  key={item.id || item.courseId}
                  className="flex items-center justify-between py-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {item.subjectCode && (
                        <span className="inline-flex items-center gap-0.5 rounded bg-brand-dark px-1.5 py-0.5 text-[10px] font-bold text-white">
                          <Hash size={10} />
                          {item.subjectCode}
                        </span>
                      )}
                      <h3 className="font-bold text-brand-dark">
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-xs text-brand-muted">
                      {item.semester} • Qty: {item.quantity}
                    </p>
                    <p className="text-xs font-semibold text-brand-primary">
                      ৳{Number(item.price || 0).toLocaleString()} each
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <p className="font-extrabold text-brand-dark">
                      ৳{itemTotal.toLocaleString()}
                    </p>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id || item.courseId)}
                      className="rounded-lg p-2 text-brand-muted transition hover:bg-red-50 hover:text-red-600"
                      aria-label="Remove item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Total & Checkout */}
        {items.length > 0 && (
          <div className="border-t border-brand-border pt-6">
            <div className="mb-6 flex items-center justify-between">
              <span className="text-base font-medium text-brand-muted">
                Total Amount
              </span>
              <span className="text-2xl font-extrabold text-brand-dark">
                ৳{totalAmount.toLocaleString()}
              </span>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              disabled={loading || items.length === 0}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-dark py-3.5 text-base font-semibold text-white shadow-md transition hover:bg-brand-primary disabled:opacity-50"
            >
              {loading ? (
                "Connecting to SSLCommerz..."
              ) : (
                <>
                  <CreditCard size={18} />
                  Pay ৳{totalAmount.toLocaleString()} with SSLCommerz
                  <ArrowRight size={18} />
                </>
              )}
            </button>

            <p className="mt-4 text-center text-xs text-brand-muted">
              🔒 Secure transaction powered by SSLCommerz Bangladesh
            </p>
          </div>
        )}
      </div>
    </main>
  );
};

export default CheckOut;