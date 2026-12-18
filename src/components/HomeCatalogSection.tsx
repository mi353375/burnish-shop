"use client";

import { useMemo, useState } from "react";
import {
  Baby,
  Cpu,
  HeartPulse,
  Home,
  Lamp,
  LayoutGrid,
  Scissors,
  Sparkles,
  Utensils,
  Watch,
} from "lucide-react";
import { Product } from "@/types/database";
import { ProductGridFilter } from "./ProductGridFilter";

const CATEGORY_META: Record<
  string,
  {
    icon: React.ComponentType<{ className?: string }>;
    accent: string;
    bn: string;
  }
> = {
  "Gadgets & Electronics": {
    icon: Cpu,
    accent: "bg-indigo-50 text-indigo-700 ring-indigo-200",
    bn: "গ্যাজেট ও ইলেকট্রনিক্স",
  },
  "Home & Living": {
    icon: Home,
    accent: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    bn: "হোম ও লিভিং",
  },
  "Kitchen & Dining": {
    icon: Utensils,
    accent: "bg-amber-50 text-amber-700 ring-amber-200",
    bn: "কিচেন ও ডাইনিং",
  },
  "Lighting & Solar": {
    icon: Lamp,
    accent: "bg-yellow-50 text-yellow-700 ring-yellow-200",
    bn: "লাইটিং ও সোলার",
  },
  "Fashion & Jewelry": {
    icon: Watch,
    accent: "bg-rose-50 text-rose-700 ring-rose-200",
    bn: "ফ্যাশন ও জুয়েলারি",
  },
  "Hair & Grooming": {
    icon: Scissors,
    accent: "bg-purple-50 text-purple-700 ring-purple-200",
    bn: "হেয়ার ও গ্রুমিং",
  },
  "Beauty & Skincare": {
    icon: Sparkles,
    accent: "bg-pink-50 text-pink-700 ring-pink-200",
    bn: "বিউটি ও স্কিনকেয়ার",
  },
  "Health & Wellness": {
    icon: HeartPulse,
    accent: "bg-teal-50 text-teal-700 ring-teal-200",
    bn: "হেলথ ও ওয়েলনেস",
  },
  "Baby, Kids & Toys": {
    icon: Baby,
    accent: "bg-sky-50 text-sky-700 ring-sky-200",
    bn: "বেবি, কিডস ও খেলনা",
  },
};

export function HomeCatalogSection({ products }: { products: Product[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = useMemo(() => {
    const map = new Map<string, { count: number; thumb?: string }>();
    for (const p of products) {
      if (!p.category) continue;
      const existing = map.get(p.category);
      if (!existing) {
        map.set(p.category, { count: 1, thumb: p.images?.[0] });
      } else {
        existing.count += 1;
        if (!existing.thumb && p.images?.[0]) existing.thumb = p.images[0];
      }
    }
    return Array.from(map.entries()).sort((a, b) => b[1].count - a[1].count);
  }, [products]);

  const handlePickCategory = (cat: string) => {
    setSelectedCategory(cat);
    const el = document.getElementById("all-products");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      {/* Smart Category Showcase */}
      <section
        id="categories"
        className="scroll-mt-20 mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8"
      >
        <div className="mb-6 flex items-end justify-between">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600">
              Shop By Category
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              ক্যাটাগরি অনুযায়ী শপিং করুন
            </h2>
          </div>
          {selectedCategory !== "All" ? (
            <button
              onClick={() => setSelectedCategory("All")}
              className="text-xs font-bold text-emerald-700 hover:underline sm:text-sm"
            >
              সব ক্যাটাগরি দেখুন
            </button>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map(([cat, info]) => {
            const meta = CATEGORY_META[cat] || {
              icon: LayoutGrid,
              accent: "bg-slate-100 text-slate-700 ring-slate-200",
              bn: cat,
            };
            const Icon = meta.icon;
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handlePickCategory(cat)}
                className={`group flex items-center gap-3 rounded-2xl border p-3 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                  isSelected
                    ? "border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20"
                    : "border-slate-200/90 bg-white hover:border-emerald-300"
                }`}
              >
                {info.thumb ? (
                  <img
                    src={info.thumb}
                    alt={cat}
                    loading="lazy"
                    className="h-12 w-12 shrink-0 rounded-xl object-cover bg-slate-100 ring-1 ring-slate-200/80"
                  />
                ) : (
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ring-1 ${meta.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-xs font-extrabold text-slate-900 sm:text-sm">
                    {cat}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {meta.bn} • {info.count}টি
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Products Grid */}
      <section
        id="all-products"
        className="scroll-mt-20 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
      >
        <div className="mb-6 flex items-end justify-between">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600">
              Our Collection
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {selectedCategory === "All"
                ? `সব প্রোডাক্ট (${products.length})`
                : selectedCategory}
            </h2>
          </div>
        </div>

        <ProductGridFilter
          products={products}
          activeCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
        />
      </section>
    </>
  );
}
