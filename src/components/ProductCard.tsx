"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Zap } from "lucide-react";
import { Product } from "@/types/database";
import { formatBDT, getDiscountPercent } from "@/lib/utils";
import { trackAddToCart } from "@/lib/tracking";
import { useCart } from "./CartContext";

export function ProductCard({ product }: { product: Product }) {
  const { setDirectItem } = useCart();
  const router = useRouter();
  const discount = getDiscountPercent(product.price, product.compare_price);
  const coverImage =
    product.images?.[0] ||
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80";

  const handleOrderNow = () => {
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
      image: coverImage,
      variant: product.variants?.[0] || undefined,
    });
    router.push("/checkout");
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl hover:shadow-slate-200/60">
      <Link
        href={`/product/${product.slug}`}
        className="relative aspect-square overflow-hidden bg-slate-50 p-2"
      >
        <div className="h-full w-full overflow-hidden rounded-xl bg-white">
          <img
            src={coverImage}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </div>
        {discount ? (
          <span className="absolute left-3.5 top-3.5 rounded-full bg-rose-600 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-sm">
            -{discount}% OFF
          </span>
        ) : null}
        <span className="absolute right-3.5 top-3.5 max-w-[55%] truncate rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-slate-600 shadow-xs backdrop-blur-xs">
          {product.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col px-4 pb-4 pt-2">
        <Link
          href={`/product/${product.slug}`}
          className="line-clamp-2 min-h-[2.75rem] text-sm font-bold leading-snug text-slate-800 transition group-hover:text-emerald-700 sm:text-[15px]"
        >
          {product.name}
        </Link>

        <div className="mt-2.5 flex items-baseline gap-2">
          <span className="text-lg font-extrabold text-emerald-700">
            {formatBDT(product.price)}
          </span>
          {product.compare_price && product.compare_price > product.price ? (
            <span className="text-xs font-medium text-slate-400 line-through">
              {formatBDT(product.compare_price)}
            </span>
          ) : null}
        </div>

        <div className="mt-auto pt-3.5">
          <button
            type="button"
            onClick={handleOrderNow}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-xs transition hover:bg-emerald-700 active:scale-[0.98]"
          >
            <Zap className="h-4 w-4 fill-amber-300 text-amber-300" />
            <span>অর্ডার করুন</span>
            <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
