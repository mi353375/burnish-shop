import Link from "next/link";
import {
  ArrowRight,
  Flame,
  Headphones,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import {
  getActiveProducts,
  getPublishedLandingPages,
  getSiteSettings,
} from "@/lib/data";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductGridFilter } from "@/components/ProductGridFilter";
import { formatBDT, getDiscountPercent } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ settings }, { products }, landingPages] = await Promise.all([
    getSiteSettings(),
    getActiveProducts(),
    getPublishedLandingPages(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar settings={settings} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,_#10b981,_transparent_50%)]" />
          <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3.5 py-1.5 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  <span>{settings.shop_name} — Trusted E-Commerce</span>
                </span>
                <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                  সেরা কোয়ালিটির প্রোডাক্ট,
                  <span className="block text-emerald-400">
                    হাতে পেয়ে টাকা পরিশোধের সুবিধা!
                  </span>
                </h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  {settings.tagline}। কোন অগ্রিম টাকা ছাড়াই ঢাকার ভেতরে ২৪ ঘণ্টায়
                  এবং সারাদেশে দ্রুত হোম ডেলিভারি।
                </p>

                <div className="mt-8 flex flex-wrap gap-3.5">
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400 sm:text-base"
                  >
                    <span>শপিং শুরু করুন</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  {landingPages[0] ? (
                    <Link
                      href={`/offer/${landingPages[0].slug}`}
                      className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-xs transition hover:bg-white/20 sm:text-base"
                    >
                      <Flame className="h-4 w-4 text-amber-400" />
                      <span>হট অফার দেখুন</span>
                    </Link>
                  ) : null}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="grid grid-cols-2 gap-3.5">
                  {[
                    {
                      icon: Truck,
                      title: "ক্যাশ অন ডেলিভারি",
                      desc: "প্রোডাক্ট চেক করে পেমেন্ট",
                    },
                    {
                      icon: ShieldCheck,
                      title: "১০০% অরিজিনাল",
                      desc: "মানসম্মত যাচাইকৃত পণ্য",
                    },
                    {
                      icon: RefreshCw,
                      title: "সহজ রিটার্ন",
                      desc: "৭ দিনের রিপ্লেসমেন্ট সুবিধা",
                    },
                    {
                      icon: Headphones,
                      title: "সাপোর্ট টিম",
                      desc: "প্রতিদিন সকাল ১০টা – রাত ১০টা",
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xs"
                    >
                      <item.icon className="h-6 w-6 text-emerald-400" />
                      <h3 className="mt-3 text-sm font-bold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Hot Offer Landing Pages Showcase */}
        {landingPages.length > 0 ? (
          <section
            id="hot-offers"
            className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8"
          >
            <div className="mb-6 flex items-end justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-600">
                  <Flame className="h-4 w-4" /> Special Offer Pages
                </span>
                <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  চলমান স্পেশাল অফারসমূহ
                </h2>
              </div>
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
                    className="group relative flex flex-col overflow-hidden rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 via-white to-amber-50/40 p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-xl sm:flex-row sm:items-center sm:gap-6"
                  >
                    {lp.hero_image ? (
                      <img
                        src={lp.hero_image}
                        alt={lp.title}
                        className="h-44 w-full shrink-0 rounded-2xl object-cover sm:h-36 sm:w-36"
                      />
                    ) : null}
                    <div className="mt-4 flex-1 sm:mt-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-800">
                          {lp.hero_badge || "স্পেশাল অফার"}
                        </span>
                        {disc ? (
                          <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-extrabold text-white">
                            {disc}% ছাড়
                          </span>
                        ) : null}
                      </div>
                      <h3 className="mt-2.5 line-clamp-2 text-lg font-extrabold text-slate-900 group-hover:text-emerald-700">
                        {lp.hero_headline}
                      </h3>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-extrabold text-emerald-700">
                            {formatBDT(lp.offer_price)}
                          </span>
                          {lp.regular_price &&
                          lp.regular_price > lp.offer_price ? (
                            <span className="text-xs text-slate-400 line-through">
                              {formatBDT(lp.regular_price)}
                            </span>
                          ) : null}
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700 group-hover:translate-x-1 transition">
                          অফার দেখুন <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* Products Catalog */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600">
                Our Collection
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                জনপ্রিয় প্রোডাক্টসমূহ
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1 text-sm font-bold text-emerald-700 hover:text-emerald-800"
            >
              <span>সব দেখুন</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <ProductGridFilter products={products} />
        </section>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
