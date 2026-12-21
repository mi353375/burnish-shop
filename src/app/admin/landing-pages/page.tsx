"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  Plus,
  Rocket,
  Trash2,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { getSupabaseBrowser } from "@/lib/supabase";
import { LandingPage } from "@/types/database";
import { formatBDT } from "@/lib/utils";

export default function AdminLandingPagesList() {
  const [pages, setPages] = useState<LandingPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadPages = async () => {
    setLoading(true);
    const supabase = getSupabaseBrowser();
    const { data } = await supabase
      .from("landing_pages")
      .select("*")
      .order("created_at", { ascending: false });
    setPages((data || []) as LandingPage[]);
    setLoading(false);
  };

  useEffect(() => {
    loadPages();
  }, []);

  const copyLink = (slug: string, id: string) => {
    const url = `${window.location.origin}/offer/${slug}`;
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const togglePublish = async (page: LandingPage) => {
    const supabase = getSupabaseBrowser();
    const { error } = await supabase
      .from("landing_pages")
      .update({ is_published: !page.is_published })
      .eq("id", page.id);
    if (!error) {
      fetch("/api/revalidate", { method: "POST" }).catch(() => {});
      setPages((prev) =>
        prev.map((p) =>
          p.id === page.id ? { ...p, is_published: !p.is_published } : p
        )
      );
    }
  };

  const deletePage = async (id: string) => {
    if (!confirm("এই ল্যান্ডিং পেজটি কি মুছে ফেলতে চাও?")) return;
    const supabase = getSupabaseBrowser();
    await supabase.from("landing_pages").delete().eq("id", id);
    fetch("/api/revalidate", { method: "POST" }).catch(() => {});
    setPages((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <AdminShell
      title="ল্যান্ডিং পেজ বিল্ডার"
      subtitle="যেকোনো প্রোডাক্টের জন্য আনলিমিটেড হাই-কনভার্টিং ল্যান্ডিং পেজ তৈরি ও শেয়ার করো"
      action={
        <Link
          href="/admin/landing-pages/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-emerald-700 sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          <span>নতুন ল্যান্ডিং পেজ</span>
        </Link>
      }
    >
      {loading ? (
        <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500">
          লোড হচ্ছে...
        </div>
      ) : pages.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-14 text-center">
          <Rocket className="mx-auto h-12 w-12 text-emerald-500" />
          <h2 className="mt-4 text-lg font-extrabold text-slate-900">
            এখনো কোনো ল্যান্ডিং পেজ তৈরি করা হয়নি
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            ফেসবুক অ্যাডের জন্য মাত্র ২ মিনিটে তোমার প্রথম অফার পেজ তৈরি করো!
          </p>
          <Link
            href="/admin/landing-pages/new"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" /> প্রথম ল্যান্ডিং পেজ বানান
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {pages.map((lp) => (
            <div
              key={lp.id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex gap-4">
                {lp.hero_image ? (
                  <img
                    src={lp.hero_image}
                    alt={lp.title}
                    className="h-24 w-24 shrink-0 rounded-xl object-cover bg-slate-100"
                  />
                ) : null}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => togglePublish(lp)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        lp.is_published
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {lp.is_published ? "Live" : "Draft"}
                    </button>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                      <Eye className="h-3.5 w-3.5" /> {lp.views_count || 0} views
                    </span>
                  </div>
                  <h3 className="mt-1.5 truncate text-base font-extrabold text-slate-900">
                    {lp.title}
                  </h3>
                  <p className="truncate font-mono text-xs text-emerald-700">
                    /offer/{lp.slug}
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-slate-900">
                    {formatBDT(lp.offer_price)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <button
                  onClick={() => copyLink(lp.slug, lp.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                >
                  {copiedId === lp.id ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> কপি হয়েছে!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> লিংক কপি (FB Ad)
                    </>
                  )}
                </button>
                <a
                  href={`/offer/${lp.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> দেখুন
                </a>
                <Link
                  href={`/admin/landing-pages/${lp.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800"
                >
                  <Edit3 className="h-3.5 w-3.5" /> এডিট
                </Link>
                <button
                  onClick={() => deletePage(lp.id)}
                  className="ml-auto rounded-xl bg-rose-50 px-3 py-2 text-rose-600 hover:bg-rose-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
