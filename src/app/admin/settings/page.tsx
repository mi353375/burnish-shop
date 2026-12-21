"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Save,
  ShieldAlert,
  Truck,
  Zap,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { getSupabaseBrowser } from "@/lib/supabase";
import { AdminIntegrations, SiteSettings } from "@/types/database";
import { DEMO_SETTINGS } from "@/lib/demo-data";

interface PixelTestResult {
  platform: "Meta Pixel" | "TikTok Pixel";
  pixelId: string;
  ok: boolean;
  message: string;
  eventSent: string;
  time: string;
}

function loadScript(src: string, id: string): Promise<boolean> {
  return new Promise((resolve) => {
    const existing = document.getElementById(id) as HTMLScriptElement | null;
    if (existing) {
      if (existing.dataset.loaded === "true") {
        resolve(true);
        return;
      }
      existing.remove();
    }
    const script = document.createElement("script");
    script.id = id;
    script.async = true;
    script.src = src;
    script.onload = () => {
      script.dataset.loaded = "true";
      resolve(true);
    };
    script.onerror = () => {
      resolve(false);
    };
    document.head.appendChild(script);
  });
}

export default function AdminSettingsPage() {
  const [form, setForm] = useState<SiteSettings>(DEMO_SETTINGS);
  const [integrations, setIntegrations] = useState<AdminIntegrations>({
    id: 1,
    primary_courier: "pathao",
    pathao_client_id: "",
    pathao_client_secret: "",
    pathao_username: "",
    pathao_password: "",
    pathao_store_id: "",
    pathao_base_url: "https://api-hermes.pathao.com",
    steadfast_api_key: "",
    steadfast_secret_key: "",
    steadfast_base_url: "https://portal.packzy.com/api/v1",
  });
  const [testingPathao, setTestingPathao] = useState(false);
  const [pathaoTestMsg, setPathaoTestMsg] = useState<{
    ok: boolean;
    text: string;
    stores?: { store_id: number; store_name: string }[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [testing, setTesting] = useState(false);
  const [testResults, setTestResults] = useState<PixelTestResult[]>([]);

  useEffect(() => {
    const supabase = getSupabaseBrowser();
    Promise.all([
      supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      supabase.from("admin_integrations").select("*").eq("id", 1).maybeSingle(),
    ]).then(([settingsRes, intRes]) => {
      if (settingsRes.data) {
        setForm({
          ...DEMO_SETTINGS,
          ...(settingsRes.data as SiteSettings),
          facebook_pixel_id: settingsRes.data.facebook_pixel_id || "",
          tiktok_pixel_id: settingsRes.data.tiktok_pixel_id || "",
          block_duplicate_orders:
            settingsRes.data.block_duplicate_orders ?? true,
          duplicate_block_hours: settingsRes.data.duplicate_block_hours ?? 24,
        });
      }
      if (intRes.data) {
        setIntegrations({
          id: 1,
          primary_courier:
            intRes.data.primary_courier === "steadfast" ? "steadfast" : "pathao",
          pathao_client_id: intRes.data.pathao_client_id || "",
          pathao_client_secret: intRes.data.pathao_client_secret || "",
          pathao_username: intRes.data.pathao_username || "",
          pathao_password: intRes.data.pathao_password || "",
          pathao_store_id: intRes.data.pathao_store_id || "",
          pathao_base_url:
            intRes.data.pathao_base_url || "https://api-hermes.pathao.com",
          steadfast_api_key: intRes.data.steadfast_api_key || "",
          steadfast_secret_key: intRes.data.steadfast_secret_key || "",
          steadfast_base_url:
            intRes.data.steadfast_base_url || "https://portal.packzy.com/api/v1",
        });
      }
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
      const [settingsUpsert, intUpsert] = await Promise.all([
        supabase.from("site_settings").upsert({
          ...form,
          id: 1,
          inside_dhaka_charge: Number(form.inside_dhaka_charge) || 0,
          outside_dhaka_charge: Number(form.outside_dhaka_charge) || 0,
          duplicate_block_hours: Math.max(
            1,
            Number(form.duplicate_block_hours) || 24
          ),
          updated_at: new Date().toISOString(),
        }),
        supabase.from("admin_integrations").upsert({
          id: 1,
          primary_courier: integrations.primary_courier || "pathao",
          pathao_client_id: integrations.pathao_client_id.trim(),
          pathao_client_secret: integrations.pathao_client_secret.trim(),
          pathao_username: integrations.pathao_username.trim(),
          pathao_password: integrations.pathao_password.trim(),
          pathao_store_id: integrations.pathao_store_id.trim(),
          pathao_base_url:
            integrations.pathao_base_url.trim() ||
            "https://api-hermes.pathao.com",
          steadfast_api_key: integrations.steadfast_api_key.trim(),
          steadfast_secret_key: integrations.steadfast_secret_key.trim(),
          steadfast_base_url:
            integrations.steadfast_base_url.trim() ||
            "https://portal.packzy.com/api/v1",
          updated_at: new Date().toISOString(),
        }),
      ]);
      if (settingsUpsert.error) throw settingsUpsert.error;
      if (intUpsert.error) throw intUpsert.error;
      fetch("/api/revalidate", { method: "POST" }).catch(() => {});
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "সেভ করা যায়নি।");
    } finally {
      setSaving(false);
    }
  };

  const handleTestPathao = async () => {
    setTestingPathao(true);
    setPathaoTestMsg(null);
    try {
      const supabase = getSupabaseBrowser();
      // Save Pathao credentials first so server route reads the latest values
      await supabase.from("admin_integrations").upsert({
        id: 1,
        primary_courier: integrations.primary_courier || "pathao",
        pathao_client_id: integrations.pathao_client_id.trim(),
        pathao_client_secret: integrations.pathao_client_secret.trim(),
        pathao_username: integrations.pathao_username.trim(),
        pathao_password: integrations.pathao_password.trim(),
        pathao_store_id: integrations.pathao_store_id.trim(),
        pathao_base_url:
          integrations.pathao_base_url.trim() || "https://api-hermes.pathao.com",
        steadfast_api_key: integrations.steadfast_api_key.trim(),
        steadfast_secret_key: integrations.steadfast_secret_key.trim(),
        steadfast_base_url:
          integrations.steadfast_base_url.trim() ||
          "https://portal.packzy.com/api/v1",
        updated_at: new Date().toISOString(),
      });

      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      const res = await fetch("/api/courier/pathao?action=stores", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        const firstStore = data.stores?.[0];
        if (firstStore?.store_id && !integrations.pathao_store_id) {
          setIntegrations((prev) => ({
            ...prev,
            pathao_store_id: String(firstStore.store_id),
          }));
        }
        setPathaoTestMsg({
          ok: true,
          text: `Pathao কানেক্ট হয়েছে! ${data.message}`,
          stores: data.stores || [],
        });
      } else {
        setPathaoTestMsg({
          ok: false,
          text: data.message || "Pathao কানেকশন ব্যর্থ হয়েছে।",
        });
      }
    } catch (err: unknown) {
      setPathaoTestMsg({
        ok: false,
        text: err instanceof Error ? err.message : "Error",
      });
    } finally {
      setTestingPathao(false);
    }
  };

  const handleTestPixelHit = async (eventType: "standard" | "purchase") => {
    const cleanMetaId = (form.facebook_pixel_id || "").replace(/[^0-9]/g, "");
    const cleanTiktokId = (form.tiktok_pixel_id || "").replace(
      /[^a-zA-Z0-9_-]/g,
      ""
    );

    if (!cleanMetaId && !cleanTiktokId) {
      setTestResults([
        {
          platform: "Meta Pixel",
          pixelId: "-",
          ok: false,
          message:
            "আগে উপরের ঘরে কমপক্ষে একটি Meta Pixel ID অথবা TikTok Pixel ID বসাও!",
          eventSent: "None",
          time: new Date().toLocaleTimeString("en-BD"),
        },
      ]);
      return;
    }

    setTesting(true);
    const results: PixelTestResult[] = [];
    const nowTime = new Date().toLocaleTimeString("en-BD");
    const testOrderId = `TEST-${Date.now().toString().slice(-6)}`;

    // 1. Test Meta Pixel
    if (cleanMetaId) {
      try {
        const w = window as unknown as Record<string, unknown>;
        if (typeof w.fbq !== "function") {
          const fbqFn = function (...args: unknown[]) {
            const fn = fbqFn as unknown as {
              callMethod?: (...a: unknown[]) => void;
              queue: unknown[];
            };
            if (fn.callMethod) {
              fn.callMethod(...args);
            } else {
              fn.queue.push(args);
            }
          };
          const fnMeta = fbqFn as unknown as {
            push: unknown;
            loaded: boolean;
            version: string;
            queue: unknown[];
          };
          fnMeta.push = fbqFn;
          fnMeta.loaded = true;
          fnMeta.version = "2.0";
          fnMeta.queue = [];
          w.fbq = fbqFn;
          w._fbq = fbqFn;
        }

        const loaded = await loadScript(
          "https://connect.facebook.net/en_US/fbevents.js",
          "meta-pixel-test-script"
        );

        if (!loaded) {
          results.push({
            platform: "Meta Pixel",
            pixelId: cleanMetaId,
            ok: false,
            message:
              "Meta স্ক্রিপ্ট (fbevents.js) ব্লক হয়েছে! ব্রাউজারের Ad-Blocker বন্ধ করে আবার চেষ্টা করো।",
            eventSent: "Blocked",
            time: nowTime,
          });
        } else {
          const fbq = w.fbq as (...args: unknown[]) => void;
          fbq("init", cleanMetaId);
          if (eventType === "purchase") {
            fbq(
              "track",
              "Purchase",
              {
                content_ids: ["test-product-1"],
                content_name: "Pixel Test Order",
                content_type: "product",
                value: 899,
                currency: "BDT",
                num_items: 1,
              },
              { eventID: testOrderId }
            );
          } else {
            fbq("track", "PageView");
            fbq("track", "ViewContent", {
              content_ids: ["test-product-1"],
              content_name: "Burnish-Shop Pixel Test Hit",
              content_type: "product",
              value: 899,
              currency: "BDT",
            });
          }

          results.push({
            platform: "Meta Pixel",
            pixelId: cleanMetaId,
            ok: true,
            message:
              eventType === "purchase"
                ? "Meta Pixel ঠিকমতো কাজ করছে! Purchase টেস্ট হিট সফলভাবে পাঠানো হয়েছে।"
                : "Meta Pixel ঠিকমতো কাজ করছে! PageView + ViewContent টেস্ট হিট সফলভাবে পাঠানো হয়েছে।",
            eventSent:
              eventType === "purchase"
                ? "Purchase (৳899)"
                : "PageView + ViewContent",
            time: nowTime,
          });
        }
      } catch (err: unknown) {
        results.push({
          platform: "Meta Pixel",
          pixelId: cleanMetaId,
          ok: false,
          message:
            err instanceof Error
              ? err.message
              : "Meta Pixel টেস্ট ব্যর্থ হয়েছে।",
          eventSent: "Error",
          time: nowTime,
        });
      }
    }

    // 2. Test TikTok Pixel
    if (cleanTiktokId) {
      try {
        const w = window as unknown as Record<string, unknown>;
        w.TiktokAnalyticsObject = "ttq";
        if (!w.ttq) {
          const ttq: Record<string, unknown> & unknown[] = [] as unknown as Record<
            string,
            unknown
          > &
            unknown[];
          const methods = [
            "page",
            "track",
            "identify",
            "instances",
            "debug",
            "on",
            "off",
            "once",
            "ready",
            "alias",
            "group",
          ];
          methods.forEach((m) => {
            ttq[m] = (...args: unknown[]) => {
              ttq.push([m, ...args]);
            };
          });
          w.ttq = ttq;
        }

        const loaded = await loadScript(
          `https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=${cleanTiktokId}&lib=ttq`,
          `tiktok-pixel-test-script-${cleanTiktokId}`
        );

        if (!loaded) {
          results.push({
            platform: "TikTok Pixel",
            pixelId: cleanTiktokId,
            ok: false,
            message:
              "TikTok স্ক্রিপ্ট ব্লক হয়েছে! Ad-Blocker বন্ধ করো অথবা TikTok Pixel ID সঠিক কিনা চেক করো।",
            eventSent: "Blocked",
            time: nowTime,
          });
        } else {
          const ttq = w.ttq as {
            page?: () => void;
            track?: (
              ev: string,
              payload?: Record<string, unknown>,
              opts?: Record<string, unknown>
            ) => void;
          };

          if (eventType === "purchase") {
            ttq.track?.(
              "CompletePayment",
              {
                contents: [
                  {
                    content_id: "test-product-1",
                    content_type: "product",
                    content_name: "Pixel Test Order",
                    quantity: 1,
                    price: 899,
                  },
                ],
                value: 899,
                currency: "BDT",
              },
              { event_id: testOrderId }
            );
          } else {
            ttq.page?.();
            ttq.track?.("ViewContent", {
              contents: [
                {
                  content_id: "test-product-1",
                  content_type: "product",
                  content_name: "Burnish-Shop Pixel Test Hit",
                  quantity: 1,
                  price: 899,
                },
              ],
              value: 899,
              currency: "BDT",
            });
          }

          results.push({
            platform: "TikTok Pixel",
            pixelId: cleanTiktokId,
            ok: true,
            message:
              eventType === "purchase"
                ? "TikTok Pixel ঠিকমতো কাজ করছে! CompletePayment টেস্ট হিট সফলভাবে পাঠানো হয়েছে।"
                : "TikTok Pixel ঠিকমতো কাজ করছে! PageView + ViewContent টেস্ট হিট সফলভাবে পাঠানো হয়েছে।",
            eventSent:
              eventType === "purchase"
                ? "CompletePayment (৳899)"
                : "PageView + ViewContent",
            time: nowTime,
          });
        }
      } catch (err: unknown) {
        results.push({
          platform: "TikTok Pixel",
          pixelId: cleanTiktokId,
          ok: false,
          message:
            err instanceof Error
              ? err.message
              : "TikTok Pixel টেস্ট ব্যর্থ হয়েছে।",
          eventSent: "Error",
          time: nowTime,
        });
      }
    }

    setTestResults(results);
    setTesting(false);
  };

  return (
    <AdminShell
      title="শপ সেটিংস"
      subtitle="শপের নাম, ফোন, WhatsApp, ডেলিভারি চার্জ, Meta ও TikTok Pixel সেটআপ করো"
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

          {/* Anti-Duplicate / Fake Order Blocker */}
          <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-amber-600" />
                <h3 className="text-sm font-extrabold text-slate-900">
                  ডুপ্লিকেট / ফেক অর্ডার প্রোটেকশন (Same Phone & IP Blocker)
                </h3>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                  form.block_duplicate_orders
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-200 text-slate-600"
                }`}
              >
                {form.block_duplicate_orders ? "Protected ON" : "OFF"}
              </span>
            </div>
            <p className="text-xs text-slate-600">
              একই মোবাইল নাম্বার অথবা একই IP অ্যাড্রেস থেকে নির্দিষ্ট সময়ের
              মধ্যে দ্বিতীয় অর্ডার অটোমেটিক ব্লক করবে (ক্যান্সেল করা অর্ডার বাদে)।
            </p>
            <div className="flex flex-wrap items-center gap-5 pt-1">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <input
                  type="checkbox"
                  checked={form.block_duplicate_orders}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      block_duplicate_orders: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-emerald-600"
                />
                <span>ডাবল অর্ডার ব্লক চালু রাখুন</span>
              </label>

              <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <span>ব্লক সময় (ঘণ্টা):</span>
                <input
                  type="number"
                  min={1}
                  max={168}
                  value={form.duplicate_block_hours}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      duplicate_block_hours: Number(e.target.value),
                    })
                  }
                  className="w-20 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-center font-mono text-sm outline-none focus:border-emerald-500"
                />
                <span className="text-slate-500">ঘণ্টা</span>
              </div>
            </div>
          </div>

          {/* PRIMARY COURIER: Pathao Courier API Integration */}
          <div className="rounded-2xl border-2 border-rose-200 bg-rose-50/40 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white">
                  <Truck className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Pathao Courier API (অটো ডিসপ্যাচ)
                    </h3>
                    <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-white">
                      Primary Courier
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Pathao Merchant Portal → Developer API থেকে Client ID,
                    Client Secret ও তোমার Pathao লগইন ইমেইল/পাসওয়ার্ড বসাও।
                    (Store ID খালি রাখলেও অটো ডিটেক্ট হবে!)
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                  integrations.pathao_client_id?.trim() &&
                  integrations.pathao_client_secret?.trim() &&
                  integrations.pathao_username?.trim()
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-200 text-slate-600"
                }`}
              >
                {integrations.pathao_client_id?.trim() &&
                integrations.pathao_client_secret?.trim() &&
                integrations.pathao_username?.trim()
                  ? "Connected"
                  : "Not Set"}
              </span>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Pathao Client ID *
                </label>
                <input
                  type="text"
                  value={integrations.pathao_client_id}
                  onChange={(e) =>
                    setIntegrations({
                      ...integrations,
                      pathao_client_id: e.target.value,
                    })
                  }
                  placeholder="Client ID..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-xs outline-none focus:border-rose-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Pathao Client Secret *
                </label>
                <input
                  type="password"
                  value={integrations.pathao_client_secret}
                  onChange={(e) =>
                    setIntegrations({
                      ...integrations,
                      pathao_client_secret: e.target.value,
                    })
                  }
                  placeholder="Client Secret..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-xs outline-none focus:border-rose-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Pathao Merchant Email (Username) *
                </label>
                <input
                  type="text"
                  value={integrations.pathao_username}
                  onChange={(e) =>
                    setIntegrations({
                      ...integrations,
                      pathao_username: e.target.value,
                    })
                  }
                  placeholder="merchant@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs outline-none focus:border-rose-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Pathao Merchant Password *
                </label>
                <input
                  type="password"
                  value={integrations.pathao_password}
                  onChange={(e) =>
                    setIntegrations({
                      ...integrations,
                      pathao_password: e.target.value,
                    })
                  }
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs outline-none focus:border-rose-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Pathao Store ID (ঐচ্ছিক — অটো আসবে)
                </label>
                <input
                  type="text"
                  value={integrations.pathao_store_id}
                  onChange={(e) =>
                    setIntegrations({
                      ...integrations,
                      pathao_store_id: e.target.value,
                    })
                  }
                  placeholder="যেমন: 123456"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-xs outline-none focus:border-rose-500"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  disabled={testingPathao}
                  onClick={handleTestPathao}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-rose-700 disabled:opacity-60"
                >
                  {testingPathao ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Zap className="h-3.5 w-3.5 text-amber-300" />
                  )}
                  <span>Pathao টেস্ট ও Store ID আনুন</span>
                </button>
              </div>
            </div>

            {pathaoTestMsg ? (
              <div
                className={`rounded-xl border p-3 text-xs ${
                  pathaoTestMsg.ok
                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                    : "border-rose-200 bg-rose-50 text-rose-800"
                }`}
              >
                <p className="font-bold">{pathaoTestMsg.text}</p>
                {pathaoTestMsg.stores && pathaoTestMsg.stores.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {pathaoTestMsg.stores.map((st) => (
                      <button
                        key={st.store_id}
                        type="button"
                        onClick={() =>
                          setIntegrations((prev) => ({
                            ...prev,
                            pathao_store_id: String(st.store_id),
                          }))
                        }
                        className="rounded-lg bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-slate-800 ring-1 ring-emerald-300 hover:bg-emerald-100"
                      >
                        {st.store_name} (#{st.store_id})
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* SECONDARY COURIER: Steadfast Courier API Integration (Private) */}
          <div className="rounded-2xl border border-purple-200 bg-purple-50/40 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-purple-600" />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Steadfast কুরিয়ার API
                    </h3>
                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      Secondary
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    বিকল্প কুরিয়ার হিসেবে Steadfast ব্যবহার করতে চাইলে Api-Key ও
                    Secret-Key বসাও।
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                  integrations.steadfast_api_key?.trim() &&
                  integrations.steadfast_secret_key?.trim()
                    ? "bg-purple-600 text-white"
                    : "bg-slate-200 text-slate-600"
                }`}
              >
                {integrations.steadfast_api_key?.trim() &&
                integrations.steadfast_secret_key?.trim()
                  ? "Connected"
                  : "Not Set"}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Steadfast Api-Key
                </label>
                <input
                  type="text"
                  value={integrations.steadfast_api_key}
                  onChange={(e) =>
                    setIntegrations({
                      ...integrations,
                      steadfast_api_key: e.target.value,
                    })
                  }
                  placeholder="Steadfast Api-Key..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-xs outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Steadfast Secret-Key
                </label>
                <input
                  type="password"
                  value={integrations.steadfast_secret_key}
                  onChange={(e) =>
                    setIntegrations({
                      ...integrations,
                      steadfast_secret_key: e.target.value,
                    })
                  }
                  placeholder="Steadfast Secret-Key..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-xs outline-none focus:border-purple-500"
                />
              </div>
            </div>
          </div>

          {/* Meta & TikTok Pixel + Live Pixel Hit Tester */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  অ্যাডস ট্র্যাকিং — Meta (Facebook) ও TikTok Pixel
                </h3>
                <p className="text-xs text-slate-600">
                  এখানে Pixel ID বসিয়ে সেভ করলেই স্টোর এবং সব ল্যান্ডিং পেজে{" "}
                  <span className="font-mono font-semibold">
                    PageView, ViewContent, AddToCart, InitiateCheckout, Purchase
                    / CompletePayment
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

            {/* Pixel Hit Test Buttons */}
            <div className="rounded-xl border border-emerald-200/80 bg-white p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
                <Activity className="h-4 w-4 text-emerald-600" />
                <span>
                  পিক্সেল কাজ করছে কিনা এখনই চেক করো (Live Pixel Hit Test)
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={testing}
                  onClick={() => handleTestPixelHit("standard")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-slate-800 disabled:opacity-60"
                >
                  {testing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Zap className="h-3.5 w-3.5 text-amber-400" />
                  )}
                  <span>পিক্সেল হিট টেস্ট করুন (PageView + ViewContent)</span>
                </button>

                <button
                  type="button"
                  disabled={testing}
                  onClick={() => handleTestPixelHit("purchase")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-extrabold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-60"
                >
                  <Zap className="h-3.5 w-3.5 text-emerald-600" />
                  <span>টেস্ট Purchase হিট পাঠান</span>
                </button>

                <a
                  href="/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  <span>লাইভ সাইট খুলুন</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              {testResults.length > 0 ? (
                <div className="space-y-2 pt-1">
                  {testResults.map((res, idx) => (
                    <div
                      key={idx}
                      className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
                        res.ok
                          ? "border-emerald-200 bg-emerald-50/80 text-emerald-950"
                          : "border-rose-200 bg-rose-50 text-rose-900"
                      }`}
                    >
                      {res.ok ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      ) : (
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                      )}
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-extrabold">
                            {res.platform}{" "}
                            <span className="font-mono font-normal opacity-80">
                              ({res.pixelId})
                            </span>
                          </span>
                          <span className="font-mono text-[11px] opacity-75">
                            {res.eventSent} • {res.time}
                          </span>
                        </div>
                        <p className="mt-0.5">{res.message}</p>
                      </div>
                    </div>
                  ))}
                  <p className="text-[11px] text-slate-500">
                    টিপস: হিট করার সাথে সাথে Meta / TikTok Events Manager-এর{" "}
                    <strong>Test Events</strong> ট্যাবে অথবা Chrome{" "}
                    <strong>Meta / TikTok Pixel Helper</strong> এক্সটেনশনেও
                    লাইভ ইভেন্টটি দেখতে পাবে!
                  </p>
                </div>
              ) : null}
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
