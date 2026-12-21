"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Flame,
  Headphones,
  RefreshCw,
  ShieldCheck,
  Truck,
  Zap,
} from "lucide-react";
import { Product } from "@/types/database";
import { formatBDT, getDiscountPercent } from "@/lib/utils";
import { trackAddToCart } from "@/lib/tracking";
import { useCart } from "./CartContext";

export function HeroProductSlider({
  products,
  hotCount,
}: {
  products: Product[];
  hotCount: number;
}) {
  const router = useRouter();
  const { setDirectItem } = useCart();
  const slides = products.filter((p) => p.images && p.images.length > 0).slice(0, 8);
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % slides.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [slides.length, paused]);

  if (slides.length === 0) return null;

  const current = slides[activeIdx] || slides[0];
  const discount = getDiscountPercent(current.price, current.compare_price);

  const handleInstantOrder = (product: Product) => {
    trackAddToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      qty: 1,
      category: product.category,
    });
    setDirectItem({
      product_id: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      qty: 1,
      image: product.images?.[0] || "",
      variant: product.variants?.[0] || undefined,
    });
    router.push("/checkout");
  };

  const prevSlide = () =>
    setActiveIdx((i) => (i - 1 + slides.length) % slides.length);
  const nextSlide = () => setActiveIdx((i) => (i + 1) % slides.length);

  return (
    <section
      className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-br from-emerald-50/90 via-white to-amber-50/70"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Decorative soft glows */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-amber-200/40 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] border border-white/80 bg-white/90 p-5 shadow-xl shadow-slate-200/60 backdrop-blur-md sm:p-8 lg:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            {/* Left Product Details + Actions */}
            <div className="order-2 lg:order-1 lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-extrabold text-rose-600 ring-1 ring-rose-200">
                  <Flame className="h-3.5 w-3.5" />
                  <span>{discount ? `${discount}% স্পেশাল ছাড়` : "ট্রেন্ডিং প্রোডাক্ট"}</span>
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                  {current.category}
                </span>
              </div>

              <Link
                href={`/product/${current.slug}`}
                className="mt-4 block text-2xl font-extrabold leading-tight tracking-tight text-slate-900 transition hover:text-emerald-700 sm:text-4xl"
              >
                {current.name}
              </Link>

              <div className="mt-4 flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-emerald-700 sm:text-4xl">
                  {formatBDT(current.price)}
                </span>
                {current.compare_price &&
                current.compare_price > current.price ? (
                  <span className="text-lg font-semibold text-slate-400 line-through">
                    {formatBDT(current.compare_price)}
                  </span>
                ) : null}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => handleInstantOrder(current)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 sm:text-base"
                >
                  <Zap className="h-4 w-4 fill-amber-300 text-amber-300" />
                  <span>এখনই অর্ডার করুন</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <a
                  href="#all-products"
                  className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3.5 text-sm font-extrabold text-slate-800 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 sm:text-base"
                >
                  <span>শপিং শুরু করুন</span>
                  <ArrowDown className="h-4 w-4" />
                </a>

                <Link
                  href="/hot-offers"
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-rose-50 px-4 py-3.5 text-sm font-extrabold text-rose-600 ring-1 ring-rose-200 transition hover:bg-rose-100"
                >
                  <Flame className="h-4 w-4" />
                  <span>হট অফার ({hotCount || 10})</span>
                </Link>
              </div>

              {/* Thumbnail Strip Switcher */}
              <div className="mt-7 flex items-center gap-2 overflow-x-auto pb-1">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      idx === activeIdx
                        ? "border-emerald-600 ring-2 ring-emerald-500/30 scale-105"
                        : "border-slate-200 opacity-65 hover:opacity-100"
                    }`}
                    aria-label={`View ${s.name}`}
                  >
                    <img
                      src={s.images[0]}
                      alt={s.name}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Right Rotating Product Photo Showcase */}
            <div className="order-1 lg:order-2 lg:col-span-6">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <Link
                  href={`/product/${current.slug}`}
                  className="block overflow-hidden rounded-3xl border border-slate-100 bg-gradient-to-br from-slate-50 to-emerald-50/40 p-3 shadow-inner"
                >
                  <img
                    key={current.id}
                    src={current.images[0]}
                    alt={current.name}
                    fetchPriority="high"
                    decoding="async"
                    className="aspect-[4/3] w-full rounded-2xl object-cover shadow-md transition-all duration-500 sm:aspect-[5/4]"
                  />
                </Link>

                {discount ? (
                  <div className="absolute right-5 top-5 flex h-14 w-14 flex-col items-center justify-center rounded-full bg-rose-600 text-white shadow-lg ring-4 ring-white">
                    <span className="text-sm font-extrabold leading-none">
                      -{discount}%
                    </span>
                    <span className="text-[9px] font-bold uppercase">OFF</span>
                  </div>
                ) : null}

                {/* Prev / Next arrows */}
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous product"
                  className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-md backdrop-blur-xs transition hover:bg-white hover:text-emerald-700"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next product"
                  className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-md backdrop-blur-xs transition hover:bg-white hover:text-emerald-700"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>

                {/* Progress dots */}
                <div className="mt-3 flex justify-center gap-1.5">
                  {slides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === activeIdx
                          ? "w-7 bg-emerald-600"
                          : "w-2 bg-slate-300 hover:bg-slate-400"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sleek Trust Strip */}
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            {
              icon: Truck,
              title: "ক্যাশ অন ডেলিভারি",
              desc: "হাতে পেয়ে টাকা পরিশোধ",
            },
            {
              icon: ShieldCheck,
              title: "১০০% অরিজিনাল পণ্য",
              desc: "মান যাচাইকৃত প্রোডাক্ট",
            },
            {
              icon: RefreshCw,
              title: "৭ দিনে সহজ রিটার্ন",
              desc: "ঝামেলামুক্ত রিপ্লেসমেন্ট",
            },
            {
              icon: Headphones,
              title: "দ্রুত সাপোর্ট টিম",
              desc: "সকাল ১০টা – রাত ১০টা",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white/85 px-4 py-3 shadow-xs backdrop-blur-xs"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <item.icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold text-slate-900">
                  {item.title}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
