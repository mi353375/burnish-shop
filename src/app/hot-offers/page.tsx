import Link from "next/link";
import { ArrowRight, Flame, Sparkles, Tag } from "lucide-react";
import {
  getActiveProducts,
  getPublishedLandingPages,
  getSiteSettings,
} from "@/lib/data";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { FlashSaleTimer } from "@/components/FlashSaleTimer";
import { formatBDT, getDiscountPercent } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HotOffersPage() {
  const [{ settings }, { products }, landingPages] = await Promise.all([
    getSiteSettings(),
    getActiveProducts(),
    getPublishedLandingPages(),
  ]);

  // Pick discounted / featured Hot Offer products (up to 12, prioritizing our 10 Hot Offers)
  const hotProducts = products
    .filter(
      (p) =>
        (p.compare_price && p.compare_price > p.price) || p.is_featured
    )
    .slice(0, 12);

  const displayProducts =
    hotProducts.length > 0 ? hotProducts : products.slice(0, 10);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar settings={settings} />

      <main className="flex-1">
        {/* Flash Sale Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-rose-950 via-slate-950 to-amber-950 text-white">
          <div className="absolute inset-0 opacity-25 bg-[radial-gradient(circle_at_top_right,_#f59e0b,_transparent_55%)]" />
          <div className="relative mx-auto max-w-7xl px-4 py-12 text-center sm:px-6 sm:py-16 lg:px-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-4 py-1.5 text-xs font-extrabold text-amber-300 ring-1 ring-amber-400/40 sm:text-sm">
              <Flame className="h-4 w-4 text-amber-400" />
              <span>হট অফার ফ্ল্যাশ সেল — ৩৫% পর্যন্ত স্পেশাল ছাড়!</span>
            </span>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
              আজকের সেরা <span className="text-amber-400">{displayProducts.length}টি হট অফার</span>
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
              সীমিত সময়ের জন্য নির্বাচিত জনপ্রিয় প্রোডাক্টগুলোতে চলছে বিশেষ
              ডিসকাউন্ট। কোনো অগ্রিম টাকা ছাড়াই ক্যাশ অন ডেলিভারিতে অর্ডার করুন!
            </p>

            <div className="mt-6 flex justify-center">
              <FlashSaleTimer initialHours={11} />
            </div>
          </div>
        </section>

        {/* Hot Offer Products Grid */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Tag className="h-5 w-5 text-rose-600" />
              <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                চলমান ডিসকাউন্ট অফার ({displayProducts.length}টি প্রোডাক্ট)
              </h2>
            </div>
            <Link
              href="/#all-products"
              className="inline-flex items-center gap-1 text-sm font-bold text-emerald-700 hover:text-emerald-800"
            >
              <span>সব প্রোডাক্ট দেখুন</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {displayProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* Special Campaign Landing Pages */}
        {landingPages.length > 0 ? (
          <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
            <div className="mb-6">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-600">
                <Sparkles className="h-4 w-4" /> Exclusive Combo Campaigns
              </span>
              <h2 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
                স্পেশাল কম্বো অফার পেজ
              </h2>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {landingPages.map((lp) => {
                const disc = getDiscountPercent(
                  lp.offer_price,
                  lp.regular_price
                );
                return (
                  <Link
                    key={lp.id}
                    href={`/offer/${lp.slug}`}
                    className="group flex flex-col overflow-hidden rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50/70 via-white to-emerald-50/50 p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-lg sm:flex-row sm:items-center sm:gap-5"
                  >
                    {lp.hero_image ? (
                      <img
                        src={lp.hero_image}
                        alt={lp.title}
                        className="h-40 w-full shrink-0 rounded-2xl object-cover sm:h-32 sm:w-32"
                      />
                    ) : null}
                    <div className="mt-3 flex-1 sm:mt-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-800">
                          {lp.hero_badge || "স্পেশাল অফার"}
                        </span>
                        {disc ? (
                          <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-extrabold text-white">
                            -{disc}%
                          </span>
                        ) : null}
                      </div>
                      <h3 className="mt-2 line-clamp-2 text-base font-extrabold text-slate-900 group-hover:text-emerald-700">
                        {lp.hero_headline}
                      </h3>
                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="flex items-baseline gap-2">
                          <span className="text-lg font-extrabold text-emerald-700">
                            {formatBDT(lp.offer_price)}
                          </span>
                          {lp.regular_price &&
                          lp.regular_price > lp.offer_price ? (
                            <span className="text-xs text-slate-400 line-through">
                              {formatBDT(lp.regular_price)}
                            </span>
                          ) : null}
                        </div>
                        <span className="text-xs font-extrabold text-emerald-700">
                          অফার দেখুন →
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ) : null}
      </main>

      <Footer settings={settings} />
    </div>
  );
}
