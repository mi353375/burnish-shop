import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Flame,
  Headphones,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { getActiveProducts, getSiteSettings } from "@/lib/data";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { FlashSaleTimer } from "@/components/FlashSaleTimer";
import { HomeCatalogSection } from "@/components/HomeCatalogSection";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ settings }, { products }] = await Promise.all([
    getSiteSettings(),
    getActiveProducts(),
  ]);

  const hotProducts = products
    .filter(
      (p) => (p.compare_price && p.compare_price > p.price) || p.is_featured
    )
    .slice(0, 10);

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
                  <a
                    href="#all-products"
                    className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400 sm:text-base"
                  >
                    <span>শপিং শুরু করুন</span>
                    <ArrowDown className="h-4 w-4" />
                  </a>
                  <Link
                    href="/hot-offers"
                    className="inline-flex items-center gap-2 rounded-2xl border border-amber-400/40 bg-amber-500/15 px-6 py-3.5 text-sm font-extrabold text-amber-200 backdrop-blur-xs transition hover:bg-amber-500/25 sm:text-base"
                  >
                    <Flame className="h-4 w-4 text-amber-400" />
                    <span>হট অফার দেখুন ({hotProducts.length || 10})</span>
                  </Link>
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

        {/* Hot Offer Flash Sale Strip */}
        {hotProducts.length > 0 ? (
          <section
            id="hot-offers"
            className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8"
          >
            <div className="rounded-3xl border border-rose-200/80 bg-gradient-to-br from-rose-50/80 via-white to-amber-50/70 p-5 sm:p-7">
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-rose-600">
                    <Flame className="h-4 w-4" /> Flash Sale — ৩৫% পর্যন্ত ছাড়!
                  </span>
                  <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                    আজকের হট অফারসমূহ
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <FlashSaleTimer initialHours={11} />
                  <Link
                    href="/hot-offers"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-rose-700 sm:text-sm"
                  >
                    <span>সব {hotProducts.length}টি অফার</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {hotProducts.slice(0, 4).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* Smart Category Cards + Full Catalog with Smooth Scroll */}
        <HomeCatalogSection products={products} />
      </main>

      <Footer settings={settings} />
    </div>
  );
}
