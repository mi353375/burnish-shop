"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { getSupabaseBrowser } from "@/lib/supabase";
import { SiteSettings } from "@/types/database";
import { DEMO_SETTINGS } from "@/lib/demo-data";

export default function AdminSettingsPage() {
  const [form, setForm] = useState<SiteSettings>(DEMO_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getSupabaseBrowser();
    supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data }) => {
        if (data)
          setForm({
            ...DEMO_SETTINGS,
            ...(data as SiteSettings),
            facebook_pixel_id: data.facebook_pixel_id || "",
            tiktok_pixel_id: data.tiktok_pixel_id || "",
          });
        setLoading(false);
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);

    try {
      const supabase = getSupabaseBrowser();
      const { error: upsertErr } = await supabase.from("site_settings").upsert({
        ...form,
        id: 1,
        inside_dhaka_charge: Number(form.inside_dhaka_charge) || 0,
        outside_dhaka_charge: Number(form.outside_dhaka_charge) || 0,
        updated_at: new Date().toISOString(),
      });
      if (upsertErr) throw upsertErr;
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "সেভ করা যায়নি।");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell
      title="শপ সেটিংস"
      subtitle="শপের নাম, ফোন, WhatsApp, ডেলিভারি চার্জ, bKash/Nagad, Meta ও TikTok Pixel সেটআপ করো"
    >
      {loading ? (
        <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500">
          লোড হচ্ছে...
        </div>
      ) : (
        <form
          onSubmit={handleSave}
          className="max-w-3xl space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                শপের নাম *
              </label>
              <input
                type="text"
                required
                value={form.shop_name}
                onChange={(e) =>
                  setForm({ ...form, shop_name: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                হেল্পলাইন ফোন নাম্বার
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              ট্যাগলাইন
            </label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              টপ অ্যানাউন্সমেন্ট বার (Top Banner)
            </label>
            <input
              type="text"
              value={form.announcement_text}
              onChange={(e) =>
                setForm({ ...form, announcement_text: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                WhatsApp নাম্বার (কান্ট্রি কোডসহ, যেমন 88017...)
              </label>
              <input
                type="text"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                শপের ঠিকানা
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                ঢাকার ভেতরে ডেলিভারি চার্জ (৳)
              </label>
              <input
                type="number"
                value={form.inside_dhaka_charge}
                onChange={(e) =>
                  setForm({
                    ...form,
                    inside_dhaka_charge: Number(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                ঢাকার বাইরে ডেলিভারি চার্জ (৳)
              </label>
              <input
                type="number"
                value={form.outside_dhaka_charge}
                onChange={(e) =>
                  setForm({
                    ...form,
                    outside_dhaka_charge: Number(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                bKash নাম্বার (Personal / Merchant)
              </label>
              <input
                type="text"
                value={form.bkash_number}
                onChange={(e) =>
                  setForm({ ...form, bkash_number: e.target.value })
                }
                placeholder="01XXXXXXXXX"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Nagad নাম্বার
              </label>
              <input
                type="text"
                value={form.nagad_number}
                onChange={(e) =>
                  setForm({ ...form, nagad_number: e.target.value })
                }
                placeholder="01XXXXXXXXX"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  অ্যাডস ট্র্যাকিং — Meta (Facebook) ও TikTok Pixel
                </h3>
                <p className="text-xs text-slate-600">
                  এখানে Pixel ID বসিয়ে সেভ করলেই স্টোর এবং সব ল্যান্ডিং পেজে{" "}
                  <span className="font-mono font-semibold">
                    PageView, ViewContent, AddToCart, InitiateCheckout, Purchase / CompletePayment
                  </span>{" "}
                  অটোমেটিক ট্র্যাক হবে।
                </p>
              </div>
              <div className="flex gap-1.5">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                    form.facebook_pixel_id?.trim()
                      ? "bg-blue-600 text-white"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  Meta: {form.facebook_pixel_id?.trim() ? "Active" : "Off"}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                    form.tiktok_pixel_id?.trim()
                      ? "bg-slate-900 text-white"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  TikTok: {form.tiktok_pixel_id?.trim() ? "Active" : "Off"}
                </span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Meta (Facebook) Pixel ID
                </label>
                <input
                  type="text"
                  value={form.facebook_pixel_id}
                  onChange={(e) =>
                    setForm({ ...form, facebook_pixel_id: e.target.value })
                  }
                  placeholder="যেমন: 123456789012345"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  TikTok Pixel ID
                </label>
                <input
                  type="text"
                  value={form.tiktok_pixel_id}
                  onChange={(e) =>
                    setForm({ ...form, tiktok_pixel_id: e.target.value })
                  }
                  placeholder="যেমন: CXXXXXXXXXXXXXXXXX"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {error ? (
            <div className="rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          ) : null}

          <div className="flex items-center gap-4 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>সেটিংস সেভ করুন</span>
            </button>

            {saved ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> সেভ হয়েছে!
              </span>
            ) : null}
          </div>
        </form>
      )}
    </AdminShell>
  );
}
