import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";
import { getActiveProducts, getSiteSettings } from "@/lib/data";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { FlashSaleTimer } from "@/components/FlashSaleTimer";
import { HeroProductSlider } from "@/components/HeroProductSlider";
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

  const sliderProducts =
    hotProducts.length >= 4 ? hotProducts : products.slice(0, 8);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50/70">
      <Navbar settings={settings} />

      <main className="flex-1">
        {/* Rotating Product Showcase Hero Slider */}
        <HeroProductSlider
          products={sliderProducts}
          hotCount={hotProducts.length || 10}
        />

        {/* Hot Offer Flash Sale Strip */}
        {hotProducts.length > 0 ? (
          <section
            id="hot-offers"
            className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8"
          >
            <div className="rounded-3xl border border-rose-200/70 bg-gradient-to-br from-rose-50/70 via-white to-amber-50/60 p-5 shadow-xs sm:p-7">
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
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-rose-700 sm:text-sm"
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
