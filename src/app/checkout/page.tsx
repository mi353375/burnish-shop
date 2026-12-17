import { getSiteSettings } from "@/lib/data";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CheckoutClient } from "@/components/CheckoutClient";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const { settings } = await getSiteSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar settings={settings} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            অর্ডার কনফার্ম করুন (Checkout)
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            মাত্র ৩০ সেকেন্ডে আপনার তথ্য দিয়ে অর্ডার সম্পন্ন করুন।
          </p>
        </div>
        <CheckoutClient settings={settings} />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
