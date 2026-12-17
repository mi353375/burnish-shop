"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertTriangle,
  ExternalLink,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Package,
  Rocket,
  Settings,
  ShoppingCart,
  Store,
  X,
} from "lucide-react";
import { getSupabaseBrowser } from "@/lib/supabase";

const NAV_ITEMS = [
  { href: "/admin", label: "ড্যাশবোর্ড", icon: LayoutDashboard },
  { href: "/admin/orders", label: "অর্ডারসমূহ", icon: ShoppingCart },
  { href: "/admin/products", label: "প্রোডাক্টস", icon: Package },
  {
    href: "/admin/landing-pages",
    label: "ল্যান্ডিং পেজ বিল্ডার",
    icon: Rocket,
  },
  { href: "/admin/settings", label: "শপ সেটিংস", icon: Settings },
];

export function AdminShell({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [userEmail, setUserEmail] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dbMissing, setDbMissing] = useState(false);

  useEffect(() => {
    const supabase = getSupabaseBrowser();
    let mounted = true;

    async function checkAuth() {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      if (!data.session) {
        router.replace("/admin/login");
        return;
      }
      setUserEmail(data.session.user.email || "Admin");
      setChecking(false);

      // Quick check if tables exist
      const { error } = await supabase
        .from("site_settings")
        .select("id")
        .limit(1);
      if (mounted && error && error.code === "42P01") {
        setDbMissing(true);
      } else if (
        mounted &&
        error &&
        error.message?.toLowerCase().includes("could not find the table")
      ) {
        setDbMissing(true);
      }
    }

    checkAuth();
    return () => {
      mounted = false;
    };
  }, [router]);

  const handleLogout = async () => {
    const supabase = getSupabaseBrowser();
    await supabase.auth.signOut();
    router.replace("/admin/login");
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 text-slate-600">
          <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
          <span className="font-semibold">অ্যাডমিন প্যানেল লোড হচ্ছে...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-100/80">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-slate-950 text-slate-300 lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-800 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 font-extrabold text-slate-950">
            B
          </div>
          <div>
            <p className="text-sm font-extrabold text-white leading-none">
              Barnish-Shop
            </p>
            <p className="text-[11px] text-emerald-400">Admin Panel</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <item.icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-4 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-bold text-emerald-400 hover:bg-slate-800"
          >
            <span className="flex items-center gap-2">
              <Store className="h-4 w-4" /> লাইভ স্টোর দেখুন
            </span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <div className="px-2 pt-1 text-[11px] text-slate-500 truncate">
            {userEmail}
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold text-rose-400 hover:bg-rose-950/50"
          >
            <LogOut className="h-4 w-4" />
            <span>লগআউট</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col bg-slate-950 text-slate-300">
            <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
              <span className="font-extrabold text-white">Barnish Admin</span>
              <button onClick={() => setMobileOpen(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {NAV_ITEMS.map((item) => {
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      active
                        ? "bg-emerald-600 text-white"
                        : "text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-slate-800 p-4 space-y-2">
              <Link
                href="/"
                className="flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-bold text-emerald-400"
              >
                <Store className="h-4 w-4" /> লাইভ স্টোর দেখুন
              </Link>
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold text-rose-400"
              >
                <LogOut className="h-4 w-4" /> লগআউট
              </button>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl leading-tight">
                {title}
              </h1>
              {subtitle ? (
                <p className="hidden text-xs text-slate-500 sm:block">
                  {subtitle}
                </p>
              ) : null}
            </div>
          </div>
          {action ? <div>{action}</div> : null}
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {dbMissing ? (
            <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <div>
                  <p className="font-extrabold">
                    ডাটাবেস টেবিল এখনো তৈরি হয়নি!
                  </p>
                  <p className="mt-1 text-xs leading-relaxed">
                    তোমার প্রজেক্টের <code>supabase/schema.sql</code> ফাইলের
                    কোডটি কপি করে Supabase Dashboard → SQL Editor-এ পেস্ট করে{" "}
                    <strong>Run</strong> বাটনে ক্লিক করো। তাহলেই প্রোডাক্ট,
                    ল্যান্ডিং পেজ ও অর্ডার লাইভ সেভ হবে!
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {children}
        </main>
      </div>
    </div>
  );
}
