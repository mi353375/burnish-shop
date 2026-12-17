import { getActiveProducts, getSiteSettings } from "@/lib/data";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductGridFilter } from "@/components/ProductGridFilter";

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const [{ settings }, { products }] = await Promise.all([
    getSiteSettings(),
    getActiveProducts(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar settings={settings} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900">
            সব প্রোডাক্ট ({products.length})
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            পছন্দের ক্যাটাগরি বেছে নিন এবং ক্যাশ অন ডেলিভারিতে অর্ডার করুন।
          </p>
        </div>
        <ProductGridFilter products={products} />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
