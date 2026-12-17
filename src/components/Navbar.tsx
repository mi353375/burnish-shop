"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Menu,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { useCart } from "./CartContext";
import { CartDrawer } from "./CartDrawer";
import { SiteSettings } from "@/types/database";

export function Navbar({ settings }: { settings: SiteSettings }) {
  const { openCart, totalItems } = useCart();
  const [mobileMenu, setMobileMenu] = useState(false);

  return (
    <>
      {settings.announcement_text ? (
        <div className="bg-slate-900 px-4 py-2 text-center text-xs font-medium text-emerald-300 sm:text-sm">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span>{settings.announcement_text}</span>
          </div>
        </div>
      ) : null}

      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu((v) => !v)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
              aria-label="Toggle Menu"
            >
              {mobileMenu ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-lg font-extrabold text-white shadow-sm">
                {settings.shop_name.charAt(0).toUpperCase()}
              </div>
              <div>
                <span className="block text-lg font-extrabold tracking-tight text-slate-900 leading-none">
                  {settings.shop_name}
                </span>
                <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
                  Trusted Online Store
                </span>
              </div>
            </Link>
          </div>

          <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-700 md:flex">
            <Link href="/" className="hover:text-emerald-600 transition">
              হোম
            </Link>
            <Link href="/shop" className="hover:text-emerald-600 transition">
              সব প্রোডাক্ট
            </Link>
            <Link
              href="/#hot-offers"
              className="flex items-center gap-1 text-amber-600 hover:text-amber-700 transition"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>স্পেশাল অফার</span>
            </Link>
            <Link
              href="/admin"
              className="flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>Admin</span>
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {settings.phone ? (
              <a
                href={`tel:${settings.phone}`}
                className="hidden items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:text-emerald-700 lg:flex"
              >
                <Phone className="h-3.5 w-3.5 text-emerald-600" />
                <span>{settings.phone}</span>
              </a>
            ) : null}

            <button
              onClick={openCart}
              className="relative flex items-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">কার্ট</span>
              {totalItems > 0 ? (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1.5 text-xs font-extrabold text-slate-950">
                  {totalItems}
                </span>
              ) : null}
            </button>
          </div>
        </div>

        {mobileMenu ? (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3 text-sm font-semibold text-slate-700">
              <Link
                href="/"
                onClick={() => setMobileMenu(false)}
                className="rounded-lg px-3 py-2 hover:bg-slate-100"
              >
                হোম
              </Link>
              <Link
                href="/shop"
                onClick={() => setMobileMenu(false)}
                className="rounded-lg px-3 py-2 hover:bg-slate-100"
              >
                সব প্রোডাক্ট
              </Link>
              <Link
                href="/#hot-offers"
                onClick={() => setMobileMenu(false)}
                className="rounded-lg px-3 py-2 text-amber-700 hover:bg-amber-50"
              >
                স্পেশাল অফার ল্যান্ডিং পেজ
              </Link>
              <Link
                href="/admin"
                onClick={() => setMobileMenu(false)}
                className="rounded-lg bg-slate-100 px-3 py-2 text-slate-900"
              >
                অ্যাডমিন প্যানেল (Admin)
              </Link>
            </div>
          </div>
        ) : null}
      </header>

      <CartDrawer />
    </>
  );
}
