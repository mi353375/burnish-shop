"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import {
  LandingFaq,
  LandingFeature,
  LandingPackage,
  LandingPage,
  LandingReview,
  ThemeColor,
} from "@/types/database";
import { getSupabaseBrowser } from "@/lib/supabase";
import { slugify } from "@/lib/utils";

const THEME_OPTIONS: { id: ThemeColor; label: string; dot: string }[] = [
  { id: "emerald", label: "Emerald Green", dot: "bg-emerald-500" },
  { id: "amber", label: "Gold Amber", dot: "bg-amber-400" },
  { id: "rose", label: "Bold Rose", dot: "bg-rose-500" },
  { id: "indigo", label: "Royal Indigo", dot: "bg-indigo-500" },
  { id: "slate", label: "Luxury Dark", dot: "bg-slate-800" },
];

export function LandingPageEditor({
  initialData,
}: {
  initialData?: LandingPage | null;
}) {
  const router = useRouter();
  const isEdit = Boolean(initialData?.id);

  const [title, setTitle] = useState(initialData?.title || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [themeColor, setThemeColor] = useState<ThemeColor>(
    initialData?.theme_color || "emerald"
  );
  const [heroBadge, setHeroBadge] = useState(
    initialData?.hero_badge || "সীমিত সময়ের স্পেশাল অফার!"
  );
  const [heroHeadline, setHeroHeadline] = useState(
    initialData?.hero_headline || ""
  );
  const [heroSubheadline, setHeroSubheadline] = useState(
    initialData?.hero_subheadline ||
      "কোন অগ্রিম টাকা ছাড়া সম্পূর্ণ ক্যাশ অন ডেলিভারিতে অর্ডার করুন। প্রোডাক্ট হাতে পেয়ে চেক করে টাকা দেবেন।"
  );
  const [heroImage, setHeroImage] = useState(initialData?.hero_image || "");
  const [videoUrl, setVideoUrl] = useState(initialData?.video_url || "");
  const [offerPrice, setOfferPrice] = useState<number>(
    initialData?.offer_price || 1290
  );
  const [regularPrice, setRegularPrice] = useState<string>(
    initialData?.regular_price ? String(initialData.regular_price) : "1800"
  );
  const [ctaText, setCtaText] = useState(
    initialData?.cta_text || "এখনই অর্ডার করুন — ক্যাশ অন ডেলিভারি"
  );
  const [countdownHours, setCountdownHours] = useState<number>(
    initialData?.countdown_hours || 24
  );
  const [deliveryInside, setDeliveryInside] = useState<number>(
    initialData?.delivery_inside_dhaka ?? 70
  );
  const [deliveryOutside, setDeliveryOutside] = useState<number>(
    initialData?.delivery_outside_dhaka ?? 130
  );
  const [isPublished, setIsPublished] = useState<boolean>(
    initialData?.is_published ?? true
  );

  const [galleryText, setGalleryText] = useState<string>(
    (initialData?.gallery_images || []).join("\n")
  );

  const [features, setFeatures] = useState<LandingFeature[]>(
    initialData?.features && initialData.features.length > 0
      ? initialData.features
      : [
          {
            title: "১০০% প্রিমিয়াম কোয়ালিটি",
            description: "সরাসরি যাচাইকৃত ও মানসম্মত প্রোডাক্ট।",
          },
          {
            title: "দ্রুত হোম ডেলিভারি",
            description: "সারা বাংলাদেশে ২৪–৭২ ঘণ্টার মধ্যে ডেলিভারি।",
          },
        ]
  );

  const [packages, setPackages] = useState<LandingPackage[]>(
    initialData?.packages && initialData.packages.length > 0
      ? initialData.packages
      : [
          {
            label: "১ পিস অফার প্যাক",
            qty: 1,
            price: 1290,
            badge: "জনপ্রিয়",
            free_delivery: false,
          },
          {
            label: "২ পিস কম্বো প্যাক (ফ্রি ডেলিভারি)",
            qty: 2,
            price: 2390,
            badge: "সেরা সেভিংস",
            free_delivery: true,
          },
        ]
  );

  const [reviews, setReviews] = useState<LandingReview[]>(
    initialData?.reviews && initialData.reviews.length > 0
      ? initialData.reviews
      : [
          {
            name: "রাকিবুল হাসান",
            location: "উত্তরা, ঢাকা",
            rating: 5,
            comment: "খুবই ভালো মানের প্রোডাক্ট পেয়েছি, ধন্যবাদ!",
          },
        ]
  );

  const [faqs, setFaqs] = useState<LandingFaq[]>(
    initialData?.faqs && initialData.faqs.length > 0
      ? initialData.faqs
      : [
          {
            question: "অর্ডার করতে কি অগ্রিম টাকা লাগবে?",
            answer:
              "না, কোনো অগ্রিম টাকা লাগবে না। প্রোডাক্ট হাতে পেয়ে টাকা দেবেন।",
          },
        ]
  );

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadFile = async (
    file: File,
    onUrl: (publicUrl: string) => void
  ) => {
    setUploading(true);
    setError(null);
    try {
      const supabase = getSupabaseBrowser();
      const ext = file.name.split(".").pop() || "jpg";
      const path = `landing/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("media")
        .upload(path, file);
      if (upErr) throw upErr;
      const { data } = supabase.storage.from("media").getPublicUrl(path);
      onUrl(data.publicUrl);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? `Upload error: ${err.message}` : "Upload failed"
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const finalSlug =
      (slug.trim() || slugify(title)) || `offer-${Date.now()}`;

    const payload = {
      title: title.trim(),
      slug: finalSlug,
      theme_color: themeColor,
      hero_badge: heroBadge.trim(),
      hero_headline: heroHeadline.trim(),
      hero_subheadline: heroSubheadline.trim(),
      hero_image: heroImage.trim(),
      video_url: videoUrl.trim(),
      offer_price: Number(offerPrice) || 0,
      regular_price: regularPrice ? Number(regularPrice) : null,
      cta_text: ctaText.trim() || "এখনই অর্ডার করুন",
      countdown_hours: Number(countdownHours) || 24,
      delivery_inside_dhaka: Number(deliveryInside) || 0,
      delivery_outside_dhaka: Number(deliveryOutside) || 0,
      gallery_images: galleryText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      features: features.filter((f) => f.title.trim()),
      packages: packages.filter((p) => p.label.trim()),
      reviews: reviews.filter((r) => r.name.trim() && r.comment.trim()),
      faqs: faqs.filter((f) => f.question.trim() && f.answer.trim()),
      is_published: isPublished,
      updated_at: new Date().toISOString(),
    };

    try {
      const supabase = getSupabaseBrowser();
      if (isEdit && initialData?.id) {
        const { error: updErr } = await supabase
          .from("landing_pages")
          .update(payload)
          .eq("id", initialData.id);
        if (updErr) throw updErr;
      } else {
        const { error: insErr } = await supabase
          .from("landing_pages")
          .insert(payload);
        if (insErr) throw insErr;
      }
      fetch("/api/revalidate", { method: "POST" }).catch(() => {});
      router.push("/admin/landing-pages");
      router.refresh();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "ল্যান্ডিং পেজ সেভ করতে সমস্যা হয়েছে।"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-16">
      {/* 1. Basic & URL */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-extrabold text-slate-900">
          ১. পেজের নাম, লিংক ও থিম কালার
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              ক্যাম্পেইন / প্রোডাক্টের নাম *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!isEdit) setSlug(slugify(e.target.value));
              }}
              placeholder="যেমন: Smart Watch Ultra Offer"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              পেজের URL Slug * (লিংক হবে: /offer/{slug || "your-slug"})
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              placeholder="smart-watch-offer"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-mono text-sm outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="mb-2 block text-xs font-bold text-slate-700">
            থিম কালার বেছে নিন
          </label>
          <div className="flex flex-wrap gap-2.5">
            {THEME_OPTIONS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setThemeColor(t.id)}
                className={`flex items-center gap-2 rounded-xl border-2 px-3.5 py-2 text-xs font-bold transition ${
                  themeColor === t.id
                    ? "border-slate-900 bg-slate-50"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <span className={`h-3.5 w-3.5 rounded-full ${t.dot}`} />
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Hero Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-extrabold text-slate-900">
          ২. হিরো সেকশন (প্রথম অংশ যা কাস্টমার দেখবে)
        </h2>
        <div className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                টপ অফার ব্যাজ
              </label>
              <input
                type="text"
                value={heroBadge}
                onChange={(e) => setHeroBadge(e.target.value)}
                placeholder="৩০% স্পেশাল ছাড় — সীমিত স্টক!"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                অর্ডার বাটন টেক্সট (CTA)
              </label>
              <input
                type="text"
                value={ctaText}
                onChange={(e) => setCtaText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              মূল হেডলাইন (Headline) *
            </label>
            <input
              type="text"
              required
              value={heroHeadline}
              onChange={(e) => setHeroHeadline(e.target.value)}
              placeholder="আকর্ষণীয় বাংলা বা ইংরেজি হেডলাইন লিখুন..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              সাব-হেডলাইন / শর্ট অফার বর্ণনা
            </label>
            <textarea
              rows={2}
              value={heroSubheadline}
              onChange={(e) => setHeroSubheadline(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                অফার দাম (৳) *
              </label>
              <input
                type="number"
                required
                value={offerPrice}
                onChange={(e) => setOfferPrice(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                রেগুলার দাম (৳)
              </label>
              <input
                type="number"
                value={regularPrice}
                onChange={(e) => setRegularPrice(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                ঢাকার ভেতরে ডেলিভারি (৳)
              </label>
              <input
                type="number"
                value={deliveryInside}
                onChange={(e) => setDeliveryInside(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                ঢাকার বাইরে ডেলিভারি (৳)
              </label>
              <input
                type="number"
                value={deliveryOutside}
                onChange={(e) => setDeliveryOutside(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">
                  হিরো ছবি (URL বা আপলোড)
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100">
                  {uploading ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Upload className="h-3 w-3" />
                  )}
                  <span>আপলোড</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadFile(f, (url) => setHeroImage(url));
                    }}
                  />
                </label>
              </div>
              <input
                type="text"
                value={heroImage}
                onChange={(e) => setHeroImage(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-mono text-xs outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                YouTube ভিডিও লিংক (ঐচ্ছিক — দিলে ছবির বদলে ভিডিও চলবে)
              </label>
              <input
                type="text"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-mono text-xs outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">
                  গ্যালারি ছবি (প্রতি লাইনে ১টি URL)
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-200">
                  <Upload className="h-3 w-3" /> গ্যালারিতে যোগ
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f)
                        uploadFile(f, (url) =>
                          setGalleryText((prev) =>
                            prev ? `${prev}\n${url}` : url
                          )
                        );
                    }}
                  />
                </label>
              </div>
              <textarea
                rows={3}
                value={galleryText}
                onChange={(e) => setGalleryText(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 font-mono text-xs outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                কাউন্টডাউন টাইমার (ঘণ্টা)
              </label>
              <input
                type="number"
                min={1}
                max={99}
                value={countdownHours}
                onChange={(e) => setCountdownHours(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Combo Packages */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              ৩. অর্ডার প্যাকেজ / কম্বো অফার
            </h2>
            <p className="text-xs text-slate-500">
              কাস্টমার অর্ডার ফর্মে যে প্যাকেজগুলো সিলেক্ট করতে পারবে (যেমন ১ পিস
              বনাম ২ পিস কম্বো)
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setPackages([
                ...packages,
                {
                  label: "",
                  qty: 1,
                  price: offerPrice,
                  badge: "",
                  free_delivery: false,
                },
              ])
            }
            className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> প্যাকেজ যোগ
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {packages.map((pkg, i) => (
            <div
              key={i}
              className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:grid-cols-12 sm:items-center"
            >
              <input
                type="text"
                value={pkg.label}
                onChange={(e) => {
                  const next = [...packages];
                  next[i] = { ...next[i], label: e.target.value };
                  setPackages(next);
                }}
                placeholder="প্যাকেজের নাম (যেমন: ২ পিস কম্বো)"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:col-span-4"
              />
              <input
                type="number"
                value={pkg.qty}
                onChange={(e) => {
                  const next = [...packages];
                  next[i] = { ...next[i], qty: Number(e.target.value) };
                  setPackages(next);
                }}
                placeholder="Qty"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:col-span-1"
              />
              <input
                type="number"
                value={pkg.price}
                onChange={(e) => {
                  const next = [...packages];
                  next[i] = { ...next[i], price: Number(e.target.value) };
                  setPackages(next);
                }}
                placeholder="Price ৳"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:col-span-2"
              />
              <input
                type="text"
                value={pkg.badge || ""}
                onChange={(e) => {
                  const next = [...packages];
                  next[i] = { ...next[i], badge: e.target.value };
                  setPackages(next);
                }}
                placeholder="ব্যাজ (ঐচ্ছিক)"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:col-span-2"
              />
              <label className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={Boolean(pkg.free_delivery)}
                  onChange={(e) => {
                    const next = [...packages];
                    next[i] = { ...next[i], free_delivery: e.target.checked };
                    setPackages(next);
                  }}
                  className="accent-emerald-600"
                />
                ফ্রি ডেলিভারি
              </label>
              <button
                type="button"
                onClick={() =>
                  setPackages(packages.filter((_, idx) => idx !== i))
                }
                className="text-rose-500 hover:text-rose-700 sm:col-span-1 sm:justify-self-end"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Features */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-900">
            ৪. প্রোডাক্টের মূল বৈশিষ্ট্যসমূহ (Features)
          </h2>
          <button
            type="button"
            onClick={() =>
              setFeatures([...features, { title: "", description: "" }])
            }
            className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> বৈশিষ্ট্য যোগ
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {features.map((feat, i) => (
            <div
              key={i}
              className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12"
            >
              <input
                type="text"
                value={feat.title}
                onChange={(e) => {
                  const next = [...features];
                  next[i] = { ...next[i], title: e.target.value };
                  setFeatures(next);
                }}
                placeholder="টাইটেল"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold sm:col-span-4"
              />
              <input
                type="text"
                value={feat.description}
                onChange={(e) => {
                  const next = [...features];
                  next[i] = { ...next[i], description: e.target.value };
                  setFeatures(next);
                }}
                placeholder="সংক্ষিপ্ত বর্ণনা"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:col-span-7"
              />
              <button
                type="button"
                onClick={() =>
                  setFeatures(features.filter((_, idx) => idx !== i))
                }
                className="text-rose-500 hover:text-rose-700 sm:col-span-1 sm:justify-self-end"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Reviews & FAQs */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">
              ৫. কাস্টমার রিভিউ
            </h2>
            <button
              type="button"
              onClick={() =>
                setReviews([
                  ...reviews,
                  { name: "", location: "", rating: 5, comment: "" },
                ])
              }
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> রিভিউ
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {reviews.map((rev, i) => (
              <div
                key={i}
                className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={rev.name}
                    onChange={(e) => {
                      const next = [...reviews];
                      next[i] = { ...next[i], name: e.target.value };
                      setReviews(next);
                    }}
                    placeholder="কাস্টমারের নাম"
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={rev.location}
                    onChange={(e) => {
                      const next = [...reviews];
                      next[i] = { ...next[i], location: e.target.value };
                      setReviews(next);
                    }}
                    placeholder="এলাকা (যেমন: ঢাকা)"
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setReviews(reviews.filter((_, idx) => idx !== i))
                    }
                    className="text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={rev.comment}
                  onChange={(e) => {
                    const next = [...reviews];
                    next[i] = { ...next[i], comment: e.target.value };
                    setReviews(next);
                  }}
                  placeholder="রিভিউ কমেন্ট..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                />
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">
              ৬. প্রশ্ন ও উত্তর (FAQ)
            </h2>
            <button
              type="button"
              onClick={() => setFaqs([...faqs, { question: "", answer: "" }])}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> প্রশ্ন যোগ
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={faq.question}
                    onChange={(e) => {
                      const next = [...faqs];
                      next[i] = { ...next[i], question: e.target.value };
                      setFaqs(next);
                    }}
                    placeholder="প্রশ্ন..."
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => setFaqs(faqs.filter((_, idx) => idx !== i))}
                    className="text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) => {
                    const next = [...faqs];
                    next[i] = { ...next[i], answer: e.target.value };
                    setFaqs(next);
                  }}
                  placeholder="উত্তর..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                />
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Save Bar */}
      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">
          {error}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <label className="flex items-center gap-2.5 text-sm font-bold text-slate-800">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="h-4 w-4 accent-emerald-600"
          />
          <span>পাবলিশ করুন (লাইভ লিংকে ভিজিটররা দেখতে পাবে)</span>
        </label>

        <div className="flex items-center gap-3">
          {isEdit && slug ? (
            <a
              href={`/offer/${slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <ExternalLink className="h-4 w-4" /> লাইভ প্রিভিউ
            </a>
          ) : null}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>
              {isEdit ? "পরিবর্তন সেভ করুন" : "ল্যান্ডিং পেজ পাবলিশ করুন"}
            </span>
          </button>
        </div>
      </div>
    </form>
  );
}
