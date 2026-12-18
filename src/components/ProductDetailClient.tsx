"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Zap,
} from "lucide-react";
import { Product, SiteSettings } from "@/types/database";
import { formatBDT, getDiscountPercent } from "@/lib/utils";
import { trackAddToCart, trackViewContent } from "@/lib/tracking";
import { useCart } from "./CartContext";

export function ProductDetailClient({
  product,
  settings,
}: {
  product: Product;
  settings: SiteSettings;
}) {
  const router = useRouter();
  const { addItem } = useCart();
  const images =
    product.images && product.images.length > 0
      ? product.images
      : [
          "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
        ];

  const [activeImage, setActiveImage] = useState(images[0]);
  const [selectedVariant, setSelectedVariant] = useState<string>(
    product.variants?.[0] || ""
  );
  const [qty, setQty] = useState(1);

  const discount = getDiscountPercent(product.price, product.compare_price);

  useEffect(() => {
    trackViewContent({
      id: product.id,
      name: product.name,
      price: product.price,
      category: product.category,
    });
  }, [product.id, product.name, product.price, product.category]);

  const handleAdd = () => {
    trackAddToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      qty,
      category: product.category,
    });
    addItem({
      product_id: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      qty,
      image: images[0],
      variant: selectedVariant || undefined,
    });
  };

  const handleOrderNow = () => {
    handleAdd();
    router.push("/checkout");
  };

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      {/* Gallery */}
      <div className="lg:col-span-6">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
          <img
            src={activeImage}
            alt={product.name}
            className="aspect-square w-full object-cover"
          />
        </div>
        {images.length > 1 ? (
          <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(img)}
                className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                  activeImage === img
                    ? "border-emerald-600 ring-2 ring-emerald-500/20"
                    : "border-slate-200 opacity-75 hover:opacity-100"
                }`}
              >
                <img
                  src={img}
                  alt={`${product.name} ${i + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Info */}
      <div className="lg:col-span-6">
        <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
          {product.category}
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {product.name}
        </h1>

        <div className="mt-4 flex flex-wrap items-baseline gap-3">
          <span className="text-3xl font-extrabold text-emerald-700">
            {formatBDT(product.price)}
          </span>
          {product.compare_price && product.compare_price > product.price ? (
            <>
              <span className="text-lg text-slate-400 line-through">
                {formatBDT(product.compare_price)}
              </span>
              {discount ? (
                <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-extrabold text-rose-700">
                  {discount}% সাশ্রয়
                </span>
              ) : null}
            </>
          ) : null}
        </div>

        {product.short_description ? (
          <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
            {product.short_description}
          </p>
        ) : null}

        {/* Variants */}
        {product.variants && product.variants.length > 0 ? (
          <div className="mt-6">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              ভ্যারিয়েন্ট / সাইজ সিলেক্ট করুন
            </label>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {product.variants.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setSelectedVariant(v)}
                  className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                    selectedVariant === v
                      ? "bg-slate-900 text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-700 hover:border-emerald-400"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {/* Quantity */}
        <div className="mt-6">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
            পরিমাণ (Quantity)
          </label>
          <div className="mt-2 inline-flex items-center rounded-xl border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="px-4 py-2.5 text-slate-700 hover:bg-slate-100"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-12 text-center text-base font-extrabold">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => setQty((q) => q + 1)}
              className="px-4 py-2.5 text-slate-700 hover:bg-slate-100"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleOrderNow}
            className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-4 text-base font-extrabold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
          >
            <Zap className="h-5 w-5" />
            <span>এখনই অর্ডার করুন</span>
          </button>
          <button
            type="button"
            onClick={handleAdd}
            className="flex items-center justify-center gap-2 rounded-2xl border-2 border-slate-900 bg-white px-6 py-4 text-base font-extrabold text-slate-900 transition hover:bg-slate-900 hover:text-white"
          >
            <ShoppingBag className="h-5 w-5" />
            <span>কার্টে যোগ করুন</span>
          </button>
        </div>

        {/* Trust strip */}
        <div className="mt-7 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 sm:grid-cols-3">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              ঢাকায় {formatBDT(settings.inside_dhaka_charge)} / বাইরে{" "}
              {formatBDT(settings.outside_dhaka_charge)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>সম্পূর্ণ ক্যাশ অন ডেলিভারি</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>চেক করে নেওয়ার সুযোগ</span>
          </div>
        </div>

        {/* Full description */}
        {product.description ? (
          <div className="mt-8 border-t border-slate-200 pt-6">
            <h2 className="text-lg font-extrabold text-slate-900">
              প্রোডাক্টের বিস্তারিত বিবরণ
            </h2>
            <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {product.description}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
