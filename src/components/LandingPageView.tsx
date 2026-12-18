"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  CheckCircle2,
  ChevronDown,
  Clock,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  User,
} from "lucide-react";
import { LandingPage, SiteSettings, ThemeColor } from "@/types/database";
import {
  formatBDT,
  generateOrderNumber,
  getDiscountPercent,
  getYouTubeEmbedUrl,
} from "@/lib/utils";
import { getSupabaseBrowser, isSupabaseConfigured } from "@/lib/supabase";
import {
  trackInitiateCheckout,
  trackPurchase,
  trackViewContent,
} from "@/lib/tracking";
import { OrderSuccessModal } from "./OrderSuccessModal";

const THEMES: Record<
  ThemeColor,
  {
    heroBg: string;
    badge: string;
    primaryBtn: string;
    accentText: string;
    softBg: string;
    borderActive: string;
  }
> = {
  emerald: {
    heroBg: "from-slate-950 via-emerald-950 to-slate-900",
    badge: "bg-emerald-500/20 text-emerald-300 ring-emerald-400/30",
    primaryBtn:
      "bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/30",
    accentText: "text-emerald-600",
    softBg: "bg-emerald-50 border-emerald-200",
    borderActive: "border-emerald-600 bg-emerald-50/80",
  },
  amber: {
    heroBg: "from-slate-950 via-amber-950 to-slate-900",
    badge: "bg-amber-500/20 text-amber-300 ring-amber-400/30",
    primaryBtn:
      "bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-amber-500/30",
    accentText: "text-amber-600",
    softBg: "bg-amber-50 border-amber-200",
    borderActive: "border-amber-600 bg-amber-50/80",
  },
  rose: {
    heroBg: "from-slate-950 via-rose-950 to-slate-900",
    badge: "bg-rose-500/20 text-rose-300 ring-rose-400/30",
    primaryBtn:
      "bg-rose-500 hover:bg-rose-400 text-white shadow-rose-500/30",
    accentText: "text-rose-600",
    softBg: "bg-rose-50 border-rose-200",
    borderActive: "border-rose-600 bg-rose-50/80",
  },
  indigo: {
    heroBg: "from-slate-950 via-indigo-950 to-slate-900",
    badge: "bg-indigo-500/20 text-indigo-300 ring-indigo-400/30",
    primaryBtn:
      "bg-indigo-500 hover:bg-indigo-400 text-white shadow-indigo-500/30",
    accentText: "text-indigo-600",
    softBg: "bg-indigo-50 border-indigo-200",
    borderActive: "border-indigo-600 bg-indigo-50/80",
  },
  slate: {
    heroBg: "from-slate-950 via-slate-800 to-slate-950",
    badge: "bg-white/15 text-slate-200 ring-white/25",
    primaryBtn: "bg-white hover:bg-slate-100 text-slate-950 shadow-white/20",
    accentText: "text-slate-900",
    softBg: "bg-slate-100 border-slate-300",
    borderActive: "border-slate-900 bg-slate-100",
  },
};

export function LandingPageView({
  page,
  settings,
}: {
  page: LandingPage;
  settings: SiteSettings;
}) {
  const theme = THEMES[page.theme_color] || THEMES.emerald;
  const discount = getDiscountPercent(page.offer_price, page.regular_price);
  const youtubeEmbed = getYouTubeEmbedUrl(page.video_url);

  const packages =
    page.packages && page.packages.length > 0
      ? page.packages
      : [
          {
            label: `${page.title} (১ পিস)`,
            qty: 1,
            price: page.offer_price,
            badge: "অফার প্রাইস",
            free_delivery: false,
          },
        ];

  const [selectedPkgIdx, setSelectedPkgIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [secondsLeft, setSecondsLeft] = useState(
    Math.max(1, page.countdown_hours || 12) * 3600
  );

  // Order Form State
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

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 3600));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    trackViewContent({
      id: page.product_id || page.id,
      name: page.title,
      price: page.offer_price,
      category: "Landing Page Offer",
    });

    if (!isSupabaseConfigured || !page.slug) return;
    const supabase = getSupabaseBrowser();
    supabase
      .rpc("increment_landing_page_views", { page_slug: page.slug })
      .then(() => {});
  }, [page.slug, page.id, page.product_id, page.title, page.offer_price]);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const activePkg = packages[selectedPkgIdx] || packages[0];
  const insideCharge =
    page.delivery_inside_dhaka ?? settings.inside_dhaka_charge ?? 70;
  const outsideCharge =
    page.delivery_outside_dhaka ?? settings.outside_dhaka_charge ?? 130;
  const deliveryCharge = activePkg.free_delivery
    ? 0
    : deliveryArea === "inside_dhaka"
      ? insideCharge
      : outsideCharge;
  const subtotal = activePkg.price;
  const total = subtotal + deliveryCharge;

  const waNumber = (settings.whatsapp || "").replace(/[^0-9]/g, "");

  const checkoutTracked = useRef(false);
  const fireInitiateCheckoutOnce = () => {
    if (checkoutTracked.current) return;
    checkoutTracked.current = true;
    trackInitiateCheckout({
      items: [
        {
          id: page.product_id || page.id,
          name: `${page.title} — ${activePkg.label}`,
          price: activePkg.price,
          qty: activePkg.qty || 1,
        },
      ],
      total,
    });
  };

  const scrollToOrder = () => {
    fireInitiateCheckoutOnce();
    const el = document.getElementById("order-form");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !phone.trim() || !address.trim()) {
      setError("অনুগ্রহ করে আপনার নাম, মোবাইল নাম্বার এবং সম্পূর্ণ ঠিকানা দিন।");
      return;
    }
    if (paymentMethod !== "cod" && !paymentTrxId.trim()) {
      setError("অনুগ্রহ করে Transaction ID দিন।");
      return;
    }

    setSubmitting(true);
    const orderNumber = generateOrderNumber();

    try {
      const supabase = getSupabaseBrowser();
      const { error: insertError } = await supabase.from("orders").insert({
        order_number: orderNumber,
        source: "landing_page",
        landing_page_slug: page.slug,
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
        items: [
          {
            product_id: page.product_id || undefined,
            name: `${page.title} — ${activePkg.label}`,
            price: activePkg.price,
            qty: activePkg.qty || 1,
            image: page.hero_image,
          },
        ],
        note: note.trim() || null,
        status: "pending",
      });

      if (insertError) {
        throw new Error(insertError.message);
      }

      trackPurchase({
        orderNumber,
        items: [
          {
            id: page.product_id || page.id,
            name: `${page.title} — ${activePkg.label}`,
            price: activePkg.price,
            qty: activePkg.qty || 1,
          },
        ],
        total,
        customerPhone: phone.trim(),
      });

      setSuccessOrder({
        orderNumber,
        customerName: name.trim(),
        total,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "অর্ডার সাবমিট করতে সমস্যা হয়েছে।";
      setError(
        `অর্ডার সাবমিট হয়নি: ${message} (Supabase-এ schema.sql রান করা আছে কিনা চেক করুন)`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 sm:pb-12">
      {/* Top Minimal Brand Strip */}
      <div className="border-b border-slate-800 bg-slate-950 px-4 py-3 text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-extrabold">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500 text-sm text-slate-950">
              {settings.shop_name.charAt(0).toUpperCase()}
            </span>
            <span>{settings.shop_name}</span>
          </Link>
          {settings.phone ? (
            <a
              href={`tel:${settings.phone}`}
              className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-emerald-300 hover:bg-white/20"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>কল করুন: {settings.phone}</span>
            </a>
          ) : null}
        </div>
      </div>

      {/* Hero Section */}
      <section className={`bg-gradient-to-br ${theme.heroBg} text-white`}>
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-16">
          <div className="mx-auto max-w-3xl text-center">
            {page.hero_badge ? (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-extrabold ring-1 sm:text-sm ${theme.badge}`}
              >
                <Sparkles className="h-4 w-4" />
                <span>{page.hero_badge}</span>
              </span>
            ) : null}

            <h1 className="mt-5 text-2xl font-extrabold leading-snug sm:text-4xl lg:text-5xl">
              {page.hero_headline}
            </h1>

            {page.hero_subheadline ? (
              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-lg">
                {page.hero_subheadline}
              </p>
            ) : null}

            {/* Countdown Timer */}
            <div className="mt-6 inline-flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-5 py-2.5 text-xs font-bold backdrop-blur-xs sm:text-sm">
              <Clock className="h-4 w-4 text-amber-400" />
              <span>অফার শেষ হতে বাকি:</span>
              <span className="font-mono text-base font-extrabold text-amber-300">
                {hours}:{mins}:{secs}
              </span>
            </div>
          </div>

          {/* Hero Media + Price Card */}
          <div className="mt-8 grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              {youtubeEmbed ? (
                <div className="aspect-video overflow-hidden rounded-3xl border-2 border-white/15 bg-black shadow-2xl">
                  <iframe
                    src={youtubeEmbed}
                    title={page.title}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : page.hero_image ? (
                <div className="overflow-hidden rounded-3xl border-2 border-white/15 bg-slate-900 shadow-2xl">
                  <img
                    src={page.hero_image}
                    alt={page.title}
                    className="max-h-[460px] w-full object-cover"
                  />
                </div>
              ) : null}
            </div>

            <div className="rounded-3xl border border-white/15 bg-white/10 p-6 text-center backdrop-blur-md lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                আজকের স্পেশাল অফার মূল্য
              </p>
              <div className="mt-2 flex items-center justify-center gap-3">
                <span className="text-4xl font-extrabold text-white">
                  {formatBDT(page.offer_price)}
                </span>
                {page.regular_price && page.regular_price > page.offer_price ? (
                  <span className="text-lg text-slate-400 line-through">
                    {formatBDT(page.regular_price)}
                  </span>
                ) : null}
              </div>
              {discount ? (
                <span className="mt-2 inline-block rounded-full bg-rose-500 px-3 py-1 text-xs font-extrabold text-white">
                  সাশ্রয় করুন {discount}%!
                </span>
              ) : null}

              <button
                type="button"
                onClick={scrollToOrder}
                className={`mt-6 flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-base font-extrabold shadow-xl transition ${theme.primaryBtn}`}
              >
                <span>{page.cta_text || "এখনই অর্ডার করুন"}</span>
                <ArrowDown className="h-5 w-5 animate-bounce" />
              </button>

              <div className="mt-5 space-y-2 text-left text-xs text-slate-200">
                <p className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>কোন অগ্রিম টাকা ছাড়াই সম্পূর্ণ ক্যাশ অন ডেলিভারি</span>
                </p>
                <p className="flex items-center gap-2">
                  <Truck className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>
                    সারা বাংলাদেশে হোম ডেলিভারি (ঢাকায় {formatBDT(insideCharge)},
                    বাইরে {formatBDT(outsideCharge)})
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>প্রোডাক্ট হাতে পেয়ে চেক করে নেওয়ার নিশ্চয়তা</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-14 px-4 py-12 sm:px-6">
        {/* Features Section */}
        {page.features && page.features.length > 0 ? (
          <section>
            <div className="text-center">
              <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                কেন এই প্রোডাক্টটি আপনার জন্য সেরা?
              </h2>
              <p className="mt-1.5 text-sm text-slate-500">
                এক নজরে দেখে নিন মূল বৈশিষ্ট্যসমূহ
              </p>
            </div>
            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              {page.features.map((feat, idx) => (
                <div
                  key={idx}
                  className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border font-extrabold ${theme.softBg} ${theme.accentText}`}
                  >
                    {idx + 1}
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      {feat.title}
                    </h3>
                    {feat.description ? (
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        {feat.description}
                      </p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-7 text-center">
              <button
                type="button"
                onClick={scrollToOrder}
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-8 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:bg-slate-800"
              >
                <span>{page.cta_text || "অর্ডার করতে ক্লিক করুন"}</span>
                <ArrowDown className="h-4 w-4" />
              </button>
            </div>
          </section>
        ) : null}

        {/* Gallery */}
        {page.gallery_images && page.gallery_images.length > 0 ? (
          <section>
            <h2 className="text-center text-2xl font-extrabold text-slate-900 sm:text-3xl">
              প্রোডাক্টের আরও ছবি দেখুন
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {page.gallery_images.map((img, i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
                >
                  <img
                    src={img}
                    alt={`${page.title} gallery ${i + 1}`}
                    className="aspect-square w-full object-cover transition hover:scale-105"
                  />
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* Customer Reviews */}
        {page.reviews && page.reviews.length > 0 ? (
          <section>
            <div className="text-center">
              <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                আমাদের কাস্টমারদের রিভিউ
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                শত শত সন্তুষ্ট কাস্টমারের বাস্তব অভিজ্ঞতা
              </p>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {page.reviews.map((rev, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex gap-1 text-amber-400">
                    {Array.from({ length: rev.rating || 5 }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <p className="text-sm font-extrabold text-slate-900">
                      {rev.name}
                    </p>
                    {rev.location ? (
                      <p className="text-xs text-slate-500">{rev.location}</p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* FAQ Accordion */}
        {page.faqs && page.faqs.length > 0 ? (
          <section className="mx-auto max-w-3xl">
            <h2 className="text-center text-2xl font-extrabold text-slate-900 sm:text-3xl">
              সাধারণ কিছু প্রশ্ন ও উত্তর
            </h2>
            <div className="mt-6 space-y-3">
              {page.faqs.map((faq, i) => {
                const isOpen = openFaq === i;
                return (
                  <div
                    key={i}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : i)}
                      className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-extrabold text-slate-900 sm:text-base"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-slate-500 transition ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen ? (
                      <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600">
                        {faq.answer}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* 1-Page Checkout Form */}
        <section
          id="order-form"
          className="scroll-mt-6 rounded-3xl border-2 border-emerald-600/30 bg-white p-6 shadow-xl sm:p-8"
        >
          <div className="text-center">
            <span className="inline-block rounded-full bg-emerald-100 px-4 py-1 text-xs font-extrabold text-emerald-800">
              ক্যাশ অন ডেলিভারি অর্ডার ফর্ম
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              অর্ডার করতে নিচের ফর্মটি পূরণ করুন
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              সঠিক তথ্য দিয়ে অর্ডার কনফার্ম করুন — আমাদের প্রতিনিধি কল করবেন।
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            onFocus={fireInitiateCheckoutOnce}
            className="mt-8 grid gap-8 lg:grid-cols-12"
          >
            {/* Step 1: Package & Customer info */}
            <div className="space-y-5 lg:col-span-7">
              <div>
                <label className="mb-2.5 block text-sm font-extrabold text-slate-900">
                  ১. প্যাকেজ সিলেক্ট করুন
                </label>
                <div className="space-y-2.5">
                  {packages.map((pkg, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedPkgIdx(idx)}
                      className={`flex w-full items-center justify-between rounded-2xl border-2 p-4 text-left transition ${
                        selectedPkgIdx === idx
                          ? theme.borderActive
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold text-slate-900">
                            {pkg.label}
                          </span>
                          {pkg.badge ? (
                            <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-950">
                              {pkg.badge}
                            </span>
                          ) : null}
                        </div>
                        {pkg.free_delivery ? (
                          <p className="mt-0.5 text-xs font-bold text-emerald-700">
                            + ফ্রি হোম ডেলিভারি!
                          </p>
                        ) : null}
                      </div>
                      <span className="text-lg font-extrabold text-slate-900">
                        {formatBDT(pkg.price)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3.5">
                <label className="block text-sm font-extrabold text-slate-900">
                  ২. আপনার ডেলিভারির তথ্য দিন
                </label>

                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="আপনার নাম লিখুন *"
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="আপনার মোবাইল নাম্বার (01XXXXXXXXX) *"
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                  <textarea
                    rows={3}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="সম্পূর্ণ ঠিকানা (বাসা/রোড, এলাকা, থানা, জেলা) *"
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="অতিরিক্ত কোনো নোট বা কালার/সাইজ (ঐচ্ছিক)"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              {/* Delivery Area */}
              <div>
                <label className="mb-2 block text-sm font-extrabold text-slate-900">
                  ৩. ডেলিভারি এরিয়া
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDeliveryArea("inside_dhaka")}
                    className={`rounded-xl border-2 p-3 text-left transition ${
                      deliveryArea === "inside_dhaka"
                        ? "border-emerald-600 bg-emerald-50"
                        : "border-slate-200"
                    }`}
                  >
                    <p className="text-xs font-extrabold text-slate-900 sm:text-sm">
                      ঢাকার ভেতরে
                    </p>
                    <p className="text-xs font-bold text-emerald-700">
                      {activePkg.free_delivery
                        ? "ফ্রি!"
                        : formatBDT(insideCharge)}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryArea("outside_dhaka")}
                    className={`rounded-xl border-2 p-3 text-left transition ${
                      deliveryArea === "outside_dhaka"
                        ? "border-emerald-600 bg-emerald-50"
                        : "border-slate-200"
                    }`}
                  >
                    <p className="text-xs font-extrabold text-slate-900 sm:text-sm">
                      ঢাকার বাইরে
                    </p>
                    <p className="text-xs font-bold text-emerald-700">
                      {activePkg.free_delivery
                        ? "ফ্রি!"
                        : formatBDT(outsideCharge)}
                    </p>
                  </button>
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <label className="mb-2 block text-sm font-extrabold text-slate-900">
                  ৪. পেমেন্ট মেথড
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "cod", label: "Cash on Delivery" },
                    { id: "bkash", label: "bKash" },
                    { id: "nagad", label: "Nagad" },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() =>
                        setPaymentMethod(m.id as "cod" | "bkash" | "nagad")
                      }
                      className={`rounded-xl border-2 px-3 py-2.5 text-center text-xs font-extrabold transition ${
                        paymentMethod === m.id
                          ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                          : "border-slate-200 text-slate-700"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {paymentMethod !== "cod" ? (
                  <div className="mt-3 space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs">
                    <p className="font-bold text-slate-800">
                      {paymentMethod === "bkash" ? "bKash" : "Nagad"} Send Money:{" "}
                      <span className="font-mono text-sm font-extrabold">
                        {paymentMethod === "bkash"
                          ? settings.bkash_number || settings.phone
                          : settings.nagad_number || settings.phone}
                      </span>
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={paymentSender}
                        onChange={(e) => setPaymentSender(e.target.value)}
                        placeholder="আপনার সেন্ডার নাম্বার"
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
                      />
                      <input
                        type="text"
                        required
                        value={paymentTrxId}
                        onChange={(e) => setPaymentTrxId(e.target.value)}
                        placeholder="Transaction ID *"
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
                      />
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Step 2: Summary + Submit */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <h3 className="text-base font-extrabold text-slate-900">
                  আপনার অর্ডার বিবরণ
                </h3>
                <div className="mt-4 flex items-center gap-3 rounded-xl bg-white p-3">
                  {page.hero_image ? (
                    <img
                      src={page.hero_image}
                      alt={page.title}
                      className="h-14 w-14 rounded-lg object-cover"
                    />
                  ) : null}
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-900">
                      {activePkg.label}
                    </p>
                    <p className="text-xs text-slate-500">
                      পরিমাণ: {activePkg.qty || 1} পিস
                    </p>
                  </div>
                  <span className="font-extrabold text-slate-900">
                    {formatBDT(subtotal)}
                  </span>
                </div>

                <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>প্রোডাক্টের দাম</span>
                    <span className="font-bold text-slate-900">
                      {formatBDT(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>ডেলিভারি চার্জ</span>
                    <span className="font-bold text-emerald-700">
                      {deliveryCharge === 0
                        ? "ফ্রি!"
                        : formatBDT(deliveryCharge)}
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
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-4 text-base font-extrabold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 disabled:opacity-60"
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

                {waNumber ? (
                  <a
                    href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                      `আসসালামু আলাইকুম, আমি "${page.title}" অফারটি সম্পর্কে জানতে চাই।`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-50"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>প্রশ্ন থাকলে WhatsApp-এ মেসেজ করুন</span>
                  </a>
                ) : null}
              </div>
            </div>
          </form>
        </section>
      </div>

      {/* Sticky Mobile CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 p-3 backdrop-blur-md sm:hidden">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold text-slate-500">অফার মূল্য</p>
            <p className="text-lg font-extrabold text-emerald-700">
              {formatBDT(page.offer_price)}
            </p>
          </div>
          <button
            type="button"
            onClick={scrollToOrder}
            className="flex-1 rounded-xl bg-emerald-600 py-3 text-sm font-extrabold text-white shadow-md"
          >
            এখনই অর্ডার করুন
          </button>
        </div>
      </div>

      {successOrder ? (
        <OrderSuccessModal
          orderNumber={successOrder.orderNumber}
          customerName={successOrder.customerName}
          total={successOrder.total}
          phone={settings.phone}
        />
      ) : null}
    </div>
  );
}
