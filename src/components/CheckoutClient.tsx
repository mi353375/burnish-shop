"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Loader2,
  MapPin,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  Truck,
  User,
} from "lucide-react";
import { SiteSettings } from "@/types/database";
import { useCart } from "./CartContext";
import { formatBDT, generateOrderNumber } from "@/lib/utils";
import { getSupabaseBrowser } from "@/lib/supabase";
import { trackInitiateCheckout, trackPurchase } from "@/lib/tracking";
import { OrderSuccessModal } from "./OrderSuccessModal";

export function CheckoutClient({ settings }: { settings: SiteSettings }) {
  const { items, subtotal, updateQty, clearCart } = useCart();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [deliveryArea, setDeliveryArea] = useState<
    "inside_dhaka" | "outside_dhaka"
  >("inside_dhaka");
  const [paymentMethod, setPaymentMethod] = useState<
    "cod" | "bkash" | "nagad"
  >("cod");
  const [paymentSender, setPaymentSender] = useState("");
  const [paymentTrxId, setPaymentTrxId] = useState("");
  const [note, setNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successOrder, setSuccessOrder] = useState<{
    orderNumber: string;
    customerName: string;
    total: number;
  } | null>(null);

  const deliveryCharge =
    deliveryArea === "inside_dhaka"
      ? settings.inside_dhaka_charge
      : settings.outside_dhaka_charge;
  const total = subtotal + deliveryCharge;

  const checkoutTracked = useRef(false);
  useEffect(() => {
    if (items.length > 0 && !checkoutTracked.current) {
      checkoutTracked.current = true;
      trackInitiateCheckout({
        items: items.map((i) => ({
          id: i.product_id,
          name: i.name,
          price: i.price,
          qty: i.qty,
        })),
        total: subtotal,
      });
    }
  }, [items, subtotal]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (items.length === 0) {
      setError("কোনো প্রোডাক্ট সিলেক্ট করা নেই! আগে একটি প্রোডাক্ট বেছে নিন।");
      return;
    }
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setError("অনুগ্রহ করে আপনার নাম, মোবাইল নাম্বার এবং সম্পূর্ণ ঠিকানা দিন।");
      return;
    }
    if (paymentMethod !== "cod" && !paymentTrxId.trim()) {
      setError("অনুগ্রহ করে পেমেন্ট Transaction ID দিন।");
      return;
    }

    setSubmitting(true);
    const orderNumber = generateOrderNumber();

    try {
      const supabase = getSupabaseBrowser();
      const { error: insertError } = await supabase.from("orders").insert({
        order_number: orderNumber,
        source: "store",
        landing_page_slug: null,
        customer_name: name.trim(),
        customer_phone: phone.trim(),
        customer_address: address.trim(),
        delivery_area: deliveryArea,
        delivery_charge: deliveryCharge,
        subtotal,
        total,
        payment_method: paymentMethod,
        payment_sender: paymentMethod === "cod" ? null : paymentSender.trim(),
        payment_trx_id: paymentMethod === "cod" ? null : paymentTrxId.trim(),
        items: items.map((i) => ({
          product_id: i.product_id,
          name: i.name,
          price: i.price,
          qty: i.qty,
          image: i.image,
          variant: i.variant,
        })),
        note: note.trim() || null,
        status: "pending",
      });

      if (insertError) {
        throw new Error(insertError.message);
      }

      trackPurchase({
        orderNumber,
        items: items.map((i) => ({
          id: i.product_id,
          name: i.name,
          price: i.price,
          qty: i.qty,
        })),
        total,
        customerPhone: phone.trim(),
      });

      clearCart();
      setSuccessOrder({
        orderNumber,
        customerName: name.trim(),
        total,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "অর্ডার সাবমিট করতে সমস্যা হয়েছে।";
      setError(`অর্ডার সাবমিট হয়নি: ${message}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (successOrder) {
    return (
      <OrderSuccessModal
        orderNumber={successOrder.orderNumber}
        customerName={successOrder.customerName}
        total={successOrder.total}
        phone={settings.phone}
      />
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xs">
        <ShoppingBag className="mx-auto h-12 w-12 text-slate-300" />
        <h2 className="mt-4 text-xl font-extrabold text-slate-900">
          কোনো প্রোডাক্ট সিলেক্ট করা হয়নি
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          যেকোনো প্রোডাক্টের &ldquo;অর্ডার করুন&rdquo; বাটনে ক্লিক করলেই সরাসরি
          এখানে অর্ডার করতে পারবেন।
        </p>
        <Link
          href="/#all-products"
          className="mt-6 inline-block rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700"
        >
          প্রোডাক্ট দেখুন
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
      {/* Left Form */}
      <div className="space-y-6 lg:col-span-7">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-extrabold text-slate-900">
            ১. ডেলিভারির তথ্য দিন
          </h2>

          <div className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-bold text-slate-700">
                আপনার পূর্ণ নাম *
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="যেমন: মোঃ তানভীর আহমেদ"
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-bold text-slate-700">
                মোবাইল নাম্বার *
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-bold text-slate-700">
                সম্পূর্ণ ঠিকানা (বাসা/রোড, থানা, জেলা) *
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <textarea
                  rows={3}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="যেমন: বাসা-১২, রোড-৫, মিরপুর-১০, ঢাকা"
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                ডেলিভারি এরিয়া সিলেক্ট করুন *
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setDeliveryArea("inside_dhaka")}
                  className={`flex items-center justify-between rounded-2xl border-2 p-3.5 text-left transition ${
                    deliveryArea === "inside_dhaka"
                      ? "border-emerald-600 bg-emerald-50/70"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      ঢাকার ভেতরে
                    </p>
                    <p className="text-xs text-slate-500">২৪–৪৮ ঘণ্টা</p>
                  </div>
                  <span className="font-extrabold text-emerald-700">
                    {formatBDT(settings.inside_dhaka_charge)}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryArea("outside_dhaka")}
                  className={`flex items-center justify-between rounded-2xl border-2 p-3.5 text-left transition ${
                    deliveryArea === "outside_dhaka"
                      ? "border-emerald-600 bg-emerald-50/70"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      ঢাকার বাইরে
                    </p>
                    <p className="text-xs text-slate-500">৪৮–৭২ ঘণ্টা</p>
                  </div>
                  <span className="font-extrabold text-emerald-700">
                    {formatBDT(settings.outside_dhaka_charge)}
                  </span>
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-bold text-slate-700">
                অতিরিক্ত নোট (ঐচ্ছিক)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="কালার/সাইজ বা বিশেষ কোনো নির্দেশনা..."
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Payment Method */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-extrabold text-slate-900">
            ২. পেমেন্ট মেথড
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              { id: "cod", label: "Cash on Delivery", sub: "হাতে পেয়ে টাকা" },
              { id: "bkash", label: "bKash", sub: "সেন্ড মানি" },
              { id: "nagad", label: "Nagad", sub: "সেন্ড মানি" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() =>
                  setPaymentMethod(m.id as "cod" | "bkash" | "nagad")
                }
                className={`rounded-2xl border-2 p-3.5 text-left transition ${
                  paymentMethod === m.id
                    ? "border-emerald-600 bg-emerald-50/70"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <p className="text-sm font-extrabold text-slate-900">
                  {m.label}
                </p>
                <p className="text-xs text-slate-500">{m.sub}</p>
              </button>
            ))}
          </div>

          {paymentMethod !== "cod" ? (
            <div className="mt-4 space-y-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm">
              <p className="font-bold text-slate-800">
                নিচের {paymentMethod === "bkash" ? "bKash" : "Nagad"} নাম্বারে{" "}
                <span className="text-emerald-700">{formatBDT(total)}</span>{" "}
                Send Money করুন:
              </p>
              <p className="font-mono text-base font-extrabold text-slate-900">
                {paymentMethod === "bkash"
                  ? settings.bkash_number || settings.phone
                  : settings.nagad_number || settings.phone}
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={paymentSender}
                  onChange={(e) => setPaymentSender(e.target.value)}
                  placeholder="যে নাম্বার থেকে পাঠিয়েছেন"
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
                <input
                  type="text"
                  required
                  value={paymentTrxId}
                  onChange={(e) => setPaymentTrxId(e.target.value)}
                  placeholder="Transaction ID (TrxID) *"
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Right Order Summary */}
      <div className="lg:col-span-5">
        <div className="sticky top-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-extrabold text-slate-900">
            আপনার অর্ডার বিবরণ
          </h2>

          <div className="mt-4 divide-y divide-slate-100">
            {items.map((item) => (
              <div
                key={`${item.product_id}-${item.variant || "d"}`}
                className="flex items-center justify-between gap-3 py-3 text-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-16 w-16 shrink-0 rounded-xl object-cover bg-slate-100"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 line-clamp-2">
                      {item.name}
                    </p>
                    {item.variant ? (
                      <p className="text-xs text-slate-500">{item.variant}</p>
                    ) : null}
                    <div className="mt-1.5 inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
                      <button
                        type="button"
                        onClick={() =>
                          updateQty(
                            item.product_id,
                            Math.max(1, item.qty - 1),
                            item.variant
                          )
                        }
                        className="px-2 py-1 text-slate-600 hover:bg-slate-200 rounded-l-lg"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-7 text-center text-xs font-extrabold">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQty(item.product_id, item.qty + 1, item.variant)
                        }
                        className="px-2 py-1 text-slate-600 hover:bg-slate-200 rounded-r-lg"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
                <span className="shrink-0 font-extrabold text-slate-900">
                  {formatBDT(item.price * item.qty)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>প্রোডাক্টের দাম</span>
              <span className="font-semibold text-slate-900">
                {formatBDT(subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span className="flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-emerald-600" /> ডেলিভারি চার্জ
              </span>
              <span className="font-semibold text-slate-900">
                {formatBDT(deliveryCharge)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-slate-900">
              <span>সর্বমোট বিল</span>
              <span className="text-2xl text-emerald-700">
                {formatBDT(total)}
              </span>
            </div>
          </div>

          {error ? (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-4 text-base font-extrabold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>অর্ডার কনফার্ম হচ্ছে...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-5 w-5" />
                <span>অর্ডার কনফার্ম করুন ({formatBDT(total)})</span>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
