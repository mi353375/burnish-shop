"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { Product } from "@/types/database";
import { ProductCard } from "./ProductCard";

const PAGE_SIZE = 24;

export function ProductGridFilter({
  products,
  showSearch = true,
  activeCategory,
  onCategoryChange,
}: {
  products: Product[];
  showSearch?: boolean;
  activeCategory?: string;
  onCategoryChange?: (cat: string) => void;
}) {
  const [internalCategory, setInternalCategory] = useState<string>("All");
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const selectedCategory =
    activeCategory !== undefined ? activeCategory : internalCategory;

  const setSelectedCategory = (cat: string) => {
    if (onCategoryChange) {
      onCategoryChange(cat);
    } else {
      setInternalCategory(cat);
    }
    setVisibleCount(PAGE_SIZE);
  };

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    counts.set("All", products.length);
    products.forEach((p) => {
      if (p.category) {
        counts.set(p.category, (counts.get(p.category) || 0) + 1);
      }
    });
    return Array.from(counts.entries());
  }, [products]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchCat =
        selectedCategory === "All" || p.category === selectedCategory;
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.short_description || "").toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [products, selectedCategory, query]);

  const visibleProducts = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  return (
    <div>
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {categoryCounts.map(([cat, count]) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
                selectedCategory === cat
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
              }`}
            >
              {cat === "All" ? `সব প্রোডাক্ট (${count})` : `${cat} (${count})`}
            </button>
          ))}
        </div>

        {showSearch ? (
          <div className="relative w-full shrink-0 sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="প্রোডাক্ট খুঁজুন..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-bold text-slate-700">
            কোনো প্রোডাক্ট পাওয়া যায়নি
          </p>
          <p className="mt-1 text-sm text-slate-500">
            অন্য ক্যাটাগরি বা কীওয়ার্ড দিয়ে চেষ্টা করুন।
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {hasMore ? (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-7 py-3.5 text-sm font-extrabold text-slate-900 shadow-xs transition hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-800"
              >
                <span>
                  আরও প্রোডাক্ট দেখুন ({visibleProducts.length} /{" "}
                  {filtered.length})
                </span>
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
