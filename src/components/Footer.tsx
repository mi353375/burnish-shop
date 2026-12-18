import Link from "next/link";
import { MapPin, MessageCircle, Phone, ShieldCheck, Truck } from "lucide-react";
import { SiteSettings } from "@/types/database";

export function Footer({ settings }: { settings: SiteSettings }) {
  const waNumber = (settings.whatsapp || "").replace(/[^0-9]/g, "");

  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-lg font-extrabold text-white">
                {settings.shop_name.charAt(0).toUpperCase()}
              </div>
              <span className="text-xl font-extrabold text-white">
                {settings.shop_name}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              {settings.tagline}
            </p>
            <div className="mt-4 flex items-center gap-4 text-xs text-emerald-400">
              <span className="flex items-center gap-1.5">
                <Truck className="h-4 w-4" /> Cash on Delivery
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4" /> 100% Authentic
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              দ্রুত লিংক
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-emerald-400 transition">
                  হোম পেজ
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-emerald-400 transition">
                  সব প্রোডাক্ট
                </Link>
              </li>
              <li>
                <Link
                  href="/hot-offers"
                  className="hover:text-emerald-400 transition"
                >
                  হট অফারসমূহ
                </Link>
              </li>
              <li>
                <Link
                  href="/#categories"
                  className="hover:text-emerald-400 transition"
                >
                  ক্যাটাগরি
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              যোগাযোগ
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              {settings.phone ? (
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-emerald-500" />
                  <a
                    href={`tel:${settings.phone}`}
                    className="hover:text-white"
                  >
                    {settings.phone}
                  </a>
                </li>
              ) : null}
              {settings.address ? (
                <li className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-emerald-500" />
                  <span>{settings.address}</span>
                </li>
              ) : null}
              {waNumber ? (
                <li className="pt-1">
                  <a
                    href={`https://wa.me/${waNumber}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600/20 px-4 py-2 text-xs font-bold text-emerald-300 ring-1 ring-emerald-500/30 hover:bg-emerald-600/30"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WhatsApp-এ মেসেজ করুন</span>
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} {settings.shop_name}. সর্বস্বত্ব সংরক্ষিত।
        </div>
      </div>

      {waNumber ? (
        <a
          href={`https://wa.me/${waNumber}`}
          target="_blank"
          rel="noreferrer"
          className="fixed bottom-5 right-5 z-30 flex h-13 w-13 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xl shadow-emerald-600/30 transition hover:scale-105 hover:bg-emerald-600"
          aria-label="WhatsApp Support"
          title="WhatsApp-এ কথা বলুন"
        >
          <MessageCircle className="h-6 w-6" />
        </a>
      ) : null}
    </footer>
  );
}
