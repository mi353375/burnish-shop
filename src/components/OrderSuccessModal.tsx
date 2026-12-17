"use client";

import Link from "next/link";
import { CheckCircle2, Home, Phone } from "lucide-react";
import { formatBDT } from "@/lib/utils";

interface OrderSuccessModalProps {
  orderNumber: string;
  customerName: string;
  total: number;
  phone?: string;
  onClose?: () => void;
}

export function OrderSuccessModal({
  orderNumber,
  customerName,
  total,
  phone,
  onClose,
}: OrderSuccessModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-3xl bg-white p-7 text-center shadow-2xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <h2 className="mt-4 text-2xl font-extrabold text-slate-900">
          অর্ডার সফলভাবে সম্পন্ন হয়েছে!
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          ধন্যবাদ <span className="font-bold text-slate-900">{customerName}</span>!
          খুব শীঘ্রই আমাদের প্রতিনিধি আপনাকে কল করে অর্ডারটি কনফার্ম করবেন।
        </p>

        <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-left text-sm">
          <div className="flex items-center justify-between">
            <span className="text-slate-600">অর্ডার নাম্বার:</span>
            <span className="font-mono font-extrabold text-emerald-800">
              {orderNumber}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-slate-600">সর্বমোট বিল:</span>
            <span className="text-base font-extrabold text-slate-900">
              {formatBDT(total)}
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          {phone ? (
            <a
              href={`tel:${phone}`}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              <Phone className="h-4 w-4 text-emerald-600" />
              <span>হেল্পলাইন: {phone}</span>
            </a>
          ) : null}
          <Link
            href="/"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700"
          >
            <Home className="h-4 w-4" />
            <span>হোম পেজে ফিরে যান</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
