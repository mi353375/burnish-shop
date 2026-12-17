"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { LandingPageEditor } from "@/components/LandingPageEditor";

export default function NewLandingPage() {
  return (
    <AdminShell
      title="নতুন ল্যান্ডিং পেজ তৈরি করুন"
      subtitle="কোড ছাড়াই প্রিমিয়াম অফার ল্যান্ডিং পেজ ও ১-পেজ অর্ডার ফর্ম তৈরি করো"
      action={
        <Link
          href="/admin/landing-pages"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> ফিরে যান
        </Link>
      }
    >
      <LandingPageEditor />
    </AdminShell>
  );
}
