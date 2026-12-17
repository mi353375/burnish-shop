"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from "lucide-react";
import { useCart } from "./CartContext";
import { formatBDT } from "@/lib/utils";

export function CartDrawer() {
  const { items, isOpen, closeCart, updateQty, removeItem, subtotal } =
    useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs transition-opacity"
        onClick={closeCart}
      />

      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">
              আপনার কার্ট ({items.length})
            </h2>
          </div>
          <button
            onClick={closeCart}
            className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 rounded-full bg-slate-100 p-5 text-slate-400">
                <ShoppingBag className="h-10 w-10" />
              </div>
              <p className="text-base font-semibold text-slate-800">
                আপনার কার্ট এখনো খালি
              </p>
              <p className="mt-1 text-sm text-slate-500">
                পছন্দের প্রোডাক্ট কার্টে যোগ করুন এবং সহজেই অর্ডার করুন।
              </p>
              <button
                onClick={closeCart}
                className="mt-5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                শপিং শুরু করুন
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={`${item.product_id}-${item.variant || "default"}`}
                  className="flex gap-3.5 rounded-2xl border border-slate-100 bg-slate-50/70 p-3"
                >
                  <img
                    src={
                      item.image ||
                      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=200&q=80"
                    }
                    alt={item.name}
                    className="h-20 w-20 shrink-0 rounded-xl object-cover bg-white"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={closeCart}
                          className="line-clamp-2 text-sm font-semibold text-slate-900 hover:text-emerald-700"
                        >
                          {item.name}
                        </Link>
                        <button
                          onClick={() =>
                            removeItem(item.product_id, item.variant)
                          }
                          className="text-slate-400 hover:text-rose-600"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      {item.variant ? (
                        <p className="mt-0.5 text-xs text-slate-500">
                          Variant: {item.variant}
                        </p>
                      ) : null}
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-sm font-bold text-emerald-700">
                        {formatBDT(item.price * item.qty)}
                      </span>
                      <div className="flex items-center rounded-lg border border-slate-200 bg-white">
                        <button
                          onClick={() =>
                            updateQty(
                              item.product_id,
                              item.qty - 1,
                              item.variant
                            )
                          }
                          className="px-2 py-1 text-slate-600 hover:bg-slate-100"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-bold">
                          {item.qty}
                        </span>
                        <button
                          onClick={() =>
                            updateQty(
                              item.product_id,
                              item.qty + 1,
                              item.variant
                            )
                          }
                          className="px-2 py-1 text-slate-600 hover:bg-slate-100"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 ? (
          <div className="border-t border-slate-200 bg-slate-50 p-5">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="text-slate-600">সাবটোটাল</span>
              <span className="text-lg font-bold text-slate-900">
                {formatBDT(subtotal)}
              </span>
            </div>
            <p className="mb-4 text-xs text-slate-500">
              ডেলিভারি চার্জ চেকআউট পেজে হিসাব করা হবে (Cash on Delivery সুবিধা)।
            </p>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-base font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
            >
              <span>অর্ডার কনফার্ম করুন</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
