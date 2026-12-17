import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getProductBySlug, getSiteSettings } from "@/lib/data";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ settings }, product] = await Promise.all([
    getSiteSettings(),
    getProductBySlug(slug),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar settings={settings} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/shop"
          className="mb-6 inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-emerald-700"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>সব প্রোডাক্টে ফিরে যান</span>
        </Link>
        <ProductDetailClient product={product} settings={settings} />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
