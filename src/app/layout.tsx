import type { Metadata } from "next";
import { Hind_Siliguri, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";
import { TrackingPixels } from "@/components/TrackingPixels";
import { getSiteSettings } from "@/lib/data";

export const revalidate = 120;

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteSettings();
  return {
    title: `${settings.shop_name} — ${settings.tagline}`,
    description: settings.tagline,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { settings } = await getSiteSettings();

  return (
    <html lang="bn" className={`${hindSiliguri.variable} ${jakarta.variable}`}>
      <head>
        <link rel="preconnect" href="https://store.newshopbdwholesale.com" />
        <link rel="dns-prefetch" href="https://store.newshopbdwholesale.com" />
        <link rel="preconnect" href="https://afwcvzpiwcxebedwoduc.supabase.co" />
        <link rel="dns-prefetch" href="https://afwcvzpiwcxebedwoduc.supabase.co" />
      </head>
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <TrackingPixels
          metaPixelId={settings.facebook_pixel_id}
          tiktokPixelId={settings.tiktok_pixel_id}
        />
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
