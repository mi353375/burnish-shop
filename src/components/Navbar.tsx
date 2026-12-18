"use client";

import Link from "next/link";
import { useState } from "react";
import { Flame, Menu, Phone, Sparkles, X } from "lucide-react";
import { SiteSettings } from "@/types/database";

export function Navbar({ settings }: { settings: SiteSettings }) {
  const [mobileMenu, setMobileMenu] = useState(false);

  return (
    <>
      {settings.announcement_text ? (
        <div className="bg-emerald-950 px-4 py-2 text-center text-xs font-medium text-emerald-100 sm:text-sm">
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

          <nav className="hidden items-center gap-7 text-sm font-bold text-slate-700 md:flex">
            <Link href="/" className="hover:text-emerald-600 transition">
              হোম
            </Link>
            <Link href="/shop" className="hover:text-emerald-600 transition">
              সব প্রোডাক্ট
            </Link>
            <Link
              href="/#categories"
              className="hover:text-emerald-600 transition"
            >
              ক্যাটাগরি
            </Link>
            <Link
              href="/hot-offers"
              className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3.5 py-1.5 text-rose-600 ring-1 ring-rose-200 hover:bg-rose-100 transition"
            >
              <Flame className="h-3.5 w-3.5" />
              <span>হট অফার</span>
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            {settings.phone ? (
              <a
                href={`tel:${settings.phone}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-emerald-700 sm:text-sm"
              >
                <Phone className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{settings.phone}</span>
                <span className="sm:hidden">কল করুন</span>
              </a>
            ) : null}
          </div>
        </div>

        {mobileMenu ? (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-2 text-sm font-bold text-slate-700">
              <Link
                href="/"
                onClick={() => setMobileMenu(false)}
                className="rounded-xl px-3.5 py-2.5 hover:bg-slate-100"
              >
                হোম
              </Link>
              <Link
                href="/shop"
                onClick={() => setMobileMenu(false)}
                className="rounded-xl px-3.5 py-2.5 hover:bg-slate-100"
              >
                সব প্রোডাক্ট
              </Link>
              <Link
                href="/#categories"
                onClick={() => setMobileMenu(false)}
                className="rounded-xl px-3.5 py-2.5 hover:bg-slate-100"
              >
                ক্যাটাগরি
              </Link>
              <Link
                href="/hot-offers"
                onClick={() => setMobileMenu(false)}
                className="flex items-center gap-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-rose-700"
              >
                <Flame className="h-4 w-4" />
                <span>হট অফার (স্পেশাল ছাড়!)</span>
              </Link>
            </div>
          </div>
        ) : null}
      </header>
    </>
  );
}
