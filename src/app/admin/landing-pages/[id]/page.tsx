"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { LandingPageEditor } from "@/components/LandingPageEditor";
import { getSupabaseBrowser } from "@/lib/supabase";
import { LandingPage } from "@/types/database";

export default function EditLandingPage() {
  const params = useParams<{ id: string }>();
  const [page, setPage] = useState<LandingPage | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = getSupabaseBrowser();
    supabase
      .from("landing_pages")
      .select("*")
      .eq("id", params.id)
      .maybeSingle()
      .then(({ data }) => {
        setPage((data as LandingPage) || null);
        setLoading(false);
      });
  }, [params.id]);

  return (
    <AdminShell
      title="ল্যান্ডিং পেজ এডিট করুন"
      subtitle={page ? `/offer/${page.slug}` : ""}
      action={
        <Link
          href="/admin/landing-pages"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> ফিরে যান
        </Link>
      }
    >
      {loading ? (
        <div className="flex items-center justify-center p-16 text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" /> লোড হচ্ছে...
        </div>
      ) : !page ? (
        <div className="rounded-2xl bg-white p-10 text-center text-sm text-rose-600">
          ল্যান্ডিং পেজটি পাওয়া যায়নি।
        </div>
      ) : (
        <LandingPageEditor initialData={page} />
      )}
    </AdminShell>
  );
}
