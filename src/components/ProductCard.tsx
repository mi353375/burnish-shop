"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag, Zap } from "lucide-react";
import { Product } from "@/types/database";
import { formatBDT, getDiscountPercent } from "@/lib/utils";
import { trackAddToCart } from "@/lib/tracking";
import { useCart } from "./CartContext";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const router = useRouter();
  const discount = getDiscountPercent(product.price, product.compare_price);
  const coverImage =
    product.images?.[0] ||
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80";

  const handleAddToCart = () => {
    trackAddToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      qty: 1,
      category: product.category,
    });
    addItem({
      product_id: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      qty: 1,
      image: coverImage,
      variant: product.variants?.[0] || undefined,
    });
  };

  const handleBuyNow = () => {
    trackAddToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      qty: 1,
      category: product.category,
    });
    addItem({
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
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <Link
        href={`/product/${product.slug}`}
        className="relative aspect-square overflow-hidden bg-slate-100"
      >
        <img
          src={coverImage}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        {discount ? (
          <span className="absolute left-3 top-3 rounded-full bg-rose-600 px-2.5 py-1 text-xs font-extrabold text-white shadow-sm">
            -{discount}%
          </span>
        ) : null}
        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700 backdrop-blur-xs">
          {product.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link
          href={`/product/${product.slug}`}
          className="line-clamp-2 text-base font-bold text-slate-900 hover:text-emerald-700 transition"
        >
          {product.name}
        </Link>
        {product.short_description ? (
          <p className="mt-1.5 line-clamp-2 text-xs text-slate-500">
            {product.short_description}
          </p>
        ) : null}

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-lg font-extrabold text-emerald-700">
            {formatBDT(product.price)}
          </span>
          {product.compare_price && product.compare_price > product.price ? (
            <span className="text-xs font-medium text-slate-400 line-through">
              {formatBDT(product.compare_price)}
            </span>
          ) : null}
        </div>

        <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
          <button
            onClick={handleAddToCart}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-800 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>কার্টে যোগ</span>
          </button>
          <button
            onClick={handleBuyNow}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>অর্ডার করুন</span>
          </button>
        </div>
      </div>
    </div>
  );
}
