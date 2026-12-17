"use client";

import { useEffect, useMemo, useState } from "react";
import {
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { getSupabaseBrowser } from "@/lib/supabase";
import { Order, OrderStatus } from "@/types/database";
import { formatBDT, ORDER_STATUS_META } from "@/lib/utils";

const STATUSES: ("all" | OrderStatus)[] = [
  "all",
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [query, setQuery] = useState("");

  const loadOrders = async () => {
    setLoading(true);
    const supabase = getSupabaseBrowser();
    const { data } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    setOrders((data || []) as Order[]);
    setLoading(false);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateStatus = async (id: string, status: OrderStatus) => {
    const supabase = getSupabaseBrowser();
    const { error } = await supabase
      .from("orders")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (!error) {
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status } : o))
      );
    }
  };

  const deleteOrder = async (id: string) => {
    if (!confirm("এই অর্ডারটি কি মুছে ফেলতে চাও?")) return;
    const supabase = getSupabaseBrowser();
    const { error } = await supabase.from("orders").delete().eq("id", id);
    if (!error) {
      setOrders((prev) => prev.filter((o) => o.id !== id));
    }
  };

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchStatus = statusFilter === "all" || o.status === statusFilter;
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        o.order_number.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_phone.toLowerCase().includes(q) ||
        o.customer_address.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [orders, statusFilter, query]);

  return (
    <AdminShell
      title="অর্ডার ম্যানেজমেন্ট"
      subtitle="স্টোর এবং ল্যান্ডিং পেজ থেকে আসা সব অর্ডার এখান থেকে ম্যানেজ করো"
      action={
        <button
          onClick={loadOrders}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" /> রিফ্রেশ
        </button>
      }
    >
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize transition ${
                statusFilter === st
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
              }`}
            >
              {st === "all" ? `সব (${orders.length})` : st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="নাম, ফোন বা অর্ডার নাম্বার..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500">
          অর্ডার লোড হচ্ছে...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          কোনো অর্ডার পাওয়া যায়নি।
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const meta =
              ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
            const phoneDigits = order.customer_phone.replace(/[^0-9]/g, "");
            const waPhone = phoneDigits.startsWith("0")
              ? `88${phoneDigits}`
              : phoneDigits;

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-extrabold text-slate-900">
                        {order.order_number}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${meta.color}`}
                      >
                        {meta.label}
                      </span>
                      {order.source === "landing_page" ? (
                        <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-bold text-purple-700">
                          Landing Page: /offer/{order.landing_page_slug}
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                          Main Store
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      {new Date(order.created_at).toLocaleString("en-BD")}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={order.status}
                      onChange={(e) =>
                        updateStatus(order.id, e.target.value as OrderStatus)
                      }
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 outline-none focus:border-emerald-500"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    <button
                      onClick={() => deleteOrder(order.id)}
                      className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete Order"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-12 text-sm">
                  <div className="md:col-span-5 space-y-1.5">
                    <p className="font-extrabold text-slate-900">
                      {order.customer_name}
                    </p>
                    <p className="text-slate-700">{order.customer_phone}</p>
                    <p className="text-xs text-slate-500">
                      {order.customer_address} (
                      {order.delivery_area === "inside_dhaka"
                        ? "ঢাকার ভেতরে"
                        : "ঢাকার বাইরে"}
                      )
                    </p>
                    {order.note ? (
                      <p className="text-xs text-amber-700">
                        নোট: {order.note}
                      </p>
                    ) : null}
                    <div className="flex gap-2 pt-1.5">
                      <a
                        href={`tel:${order.customer_phone}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200"
                      >
                        <Phone className="h-3.5 w-3.5 text-emerald-600" /> কল
                      </a>
                      <a
                        href={`https://wa.me/${waPhone}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                      </a>
                    </div>
                  </div>

                  <div className="md:col-span-4 space-y-1.5">
                    <p className="text-xs font-bold uppercase text-slate-400">
                      প্রোডাক্টসমূহ
                    </p>
                    {(order.items || []).map((item, idx) => (
                      <div key={idx} className="text-xs text-slate-700">
                        <span className="font-bold">{item.name}</span> ×{" "}
                        {item.qty}{" "}
                        {item.variant ? `(${item.variant})` : ""} —{" "}
                        {formatBDT(item.price)}
                      </div>
                    ))}
                  </div>

                  <div className="md:col-span-3 md:text-right space-y-1">
                    <p className="text-xs text-slate-500">
                      সাবটোটাল: {formatBDT(order.subtotal)}
                    </p>
                    <p className="text-xs text-slate-500">
                      ডেলিভারি: {formatBDT(order.delivery_charge)}
                    </p>
                    <p className="text-lg font-extrabold text-emerald-700">
                      {formatBDT(order.total)}
                    </p>
                    <p className="text-xs font-bold uppercase text-slate-600">
                      পেমেন্ট: {order.payment_method}
                    </p>
                    {order.payment_trx_id ? (
                      <p className="font-mono text-xs text-amber-700">
                        TrxID: {order.payment_trx_id}
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AdminShell>
  );
}
