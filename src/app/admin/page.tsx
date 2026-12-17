"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  DollarSign,
  Package,
  Plus,
  Rocket,
  ShoppingCart,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { getSupabaseBrowser } from "@/lib/supabase";
import { Order } from "@/types/database";
import { formatBDT, ORDER_STATUS_META } from "@/lib/utils";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0,
    productsCount: 0,
    landingPagesCount: 0,
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = getSupabaseBrowser();
    async function load() {
      const [ordersRes, productsRes, lpRes] = await Promise.all([
        supabase
          .from("orders")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase
          .from("landing_pages")
          .select("id", { count: "exact", head: true }),
      ]);

      const orders = (ordersRes.data || []) as Order[];
      const pending = orders.filter((o) => o.status === "pending").length;
      const revenue = orders
        .filter((o) => o.status !== "cancelled")
        .reduce((sum, o) => sum + (o.total || 0), 0);

      setStats({
        totalOrders: orders.length,
        pendingOrders: pending,
        totalRevenue: revenue,
        productsCount: productsRes.count || 0,
        landingPagesCount: lpRes.count || 0,
      });
      setRecentOrders(orders.slice(0, 8));
      setLoading(false);
    }
    load();
  }, []);

  return (
    <AdminShell
      title="ড্যাশবোর্ড ওভারভিউ"
      subtitle="তোমার শপের আজকের অবস্থা, অর্ডার এবং ল্যান্ডিং পেজ এক নজরে"
      action={
        <Link
          href="/admin/landing-pages/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-emerald-700 sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          <span>নতুন ল্যান্ডিং পেজ</span>
        </Link>
      }
    >
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">মোট বিক্রি</span>
            <DollarSign className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {formatBDT(stats.totalRevenue)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              মোট অর্ডার ({stats.pendingOrders} পেন্ডিং)
            </span>
            <ShoppingCart className="h-5 w-5 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {stats.totalOrders}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              মোট প্রোডাক্ট
            </span>
            <Package className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {stats.productsCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              ল্যান্ডিং পেজ
            </span>
            <Rocket className="h-5 w-5 text-purple-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {stats.landingPagesCount}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Link
          href="/admin/landing-pages/new"
          className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 p-5 text-white shadow-sm transition hover:opacity-95"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-200">
              No-Code Builder
            </p>
            <h2 className="mt-1 text-lg font-extrabold">
              নতুন হাই-কনভার্টিং ল্যান্ডিং পেজ বানান
            </h2>
            <p className="mt-0.5 text-xs text-emerald-100">
              ফেসবুক অ্যাডের জন্য ২ মিনিটে নতুন অফার পেজ তৈরি করুন
            </p>
          </div>
          <ArrowRight className="h-6 w-6 shrink-0" />
        </Link>

        <Link
          href="/admin/products"
          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Catalog
            </p>
            <h2 className="mt-1 text-lg font-extrabold text-slate-900">
              প্রোডাক্ট যোগ ও আপডেট করুন
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              ছবি আপলোড, দাম, স্টক ও ভ্যারিয়েন্ট ম্যানেজ করুন
            </p>
          </div>
          <ArrowRight className="h-6 w-6 shrink-0 text-slate-400" />
        </Link>
      </div>

      {/* Recent Orders */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-extrabold text-slate-900">
            সাম্প্রতিক অর্ডারসমূহ
          </h2>
          <Link
            href="/admin/orders"
            className="text-xs font-bold text-emerald-700 hover:underline"
          >
            সব অর্ডার দেখুন →
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            লোড হচ্ছে...
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            <Clock className="mx-auto mb-2 h-8 w-8 text-slate-300" />
            এখনো কোনো অর্ডার আসেনি।
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">অর্ডার #</th>
                  <th className="px-5 py-3">কাস্টমার</th>
                  <th className="px-5 py-3">সোর্স</th>
                  <th className="px-5 py-3">মোট</th>
                  <th className="px-5 py-3">স্ট্যাটাস</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((order) => {
                  const meta =
                    ORDER_STATUS_META[order.status] ||
                    ORDER_STATUS_META.pending;
                  return (
                    <tr key={order.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-900">
                        {order.order_number}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-slate-900">
                          {order.customer_name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {order.customer_phone}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs">
                        {order.source === "landing_page" ? (
                          <span className="rounded-full bg-purple-100 px-2.5 py-0.5 font-bold text-purple-700">
                            LP: /{order.landing_page_slug}
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-600">
                            Main Store
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-extrabold text-emerald-700">
                        {formatBDT(order.total)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold ${meta.color}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
