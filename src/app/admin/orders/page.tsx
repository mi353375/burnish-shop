"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  CheckSquare,
  Clock,
  Globe,
  Loader2,
  MessageCircle,
  Package,
  Phone,
  Printer,
  RefreshCw,
  Search,
  Send,
  ShoppingCart,
  Square,
  Trash2,
  Truck,
  UserPlus,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { getSupabaseBrowser } from "@/lib/supabase";
import {
  IncompleteOrder,
  Order,
  OrderStatus,
  SiteSettings,
} from "@/types/database";
import {
  formatBDT,
  generateOrderNumber,
  ORDER_STATUS_META,
} from "@/lib/utils";
import { DEMO_SETTINGS } from "@/lib/demo-data";

const STATUSES: ("all" | OrderStatus)[] = [
  "all",
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

function escapeHtml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export default function AdminOrdersPage() {
  const [activeTab, setActiveTab] = useState<"orders" | "incomplete">("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [incompleteOrders, setIncompleteOrders] = useState<IncompleteOrder[]>(
    []
  );
  const [settings, setSettings] = useState<SiteSettings>(DEMO_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [query, setQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const [sendingCourierIds, setSendingCourierIds] = useState<Set<string>>(
    new Set()
  );
  const [checkingCid, setCheckingCid] = useState<string | null>(null);
  const [convertingId, setConvertingId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const showNotice = (type: "success" | "error", text: string) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 6000);
  };

  const loadAll = async () => {
    setLoading(true);
    const supabase = getSupabaseBrowser();
    const [ordersRes, incRes, settingsRes] = await Promise.all([
      supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("incomplete_orders")
        .select("*")
        .neq("status", "converted")
        .order("updated_at", { ascending: false }),
      supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
    ]);

    setOrders((ordersRes.data || []) as Order[]);
    setIncompleteOrders((incRes.data || []) as IncompleteOrder[]);
    if (settingsRes.data) setSettings(settingsRes.data as SiteSettings);
    setSelectedIds(new Set());
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const stats = useMemo(() => {
    const pending = orders.filter((o) => o.status === "pending").length;
    const confirmed = orders.filter((o) => o.status === "confirmed").length;
    const shipped = orders.filter((o) => o.status === "shipped").length;
    const delivered = orders.filter((o) => o.status === "delivered").length;
    const revenue = orders
      .filter((o) => o.status !== "cancelled")
      .reduce((s, o) => s + (o.total || 0), 0);
    return {
      total: orders.length,
      pending,
      confirmed,
      shipped,
      delivered,
      revenue,
      incomplete: incompleteOrders.length,
    };
  }, [orders, incompleteOrders]);

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      const matchStatus = statusFilter === "all" || o.status === statusFilter;
      const matchQ =
        !q ||
        o.order_number.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_phone.toLowerCase().includes(q) ||
        o.customer_address.toLowerCase().includes(q) ||
        (o.customer_ip || "").toLowerCase().includes(q) ||
        (o.courier_consignment_id || "").toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [orders, statusFilter, query]);

  const filteredIncomplete = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return incompleteOrders;
    return incompleteOrders.filter(
      (i) =>
        i.customer_name.toLowerCase().includes(q) ||
        i.customer_phone.toLowerCase().includes(q) ||
        i.customer_address.toLowerCase().includes(q) ||
        (i.customer_ip || "").toLowerCase().includes(q)
    );
  }, [incompleteOrders, query]);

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

  const bulkUpdateStatus = async (status: OrderStatus) => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    const supabase = getSupabaseBrowser();
    const { error } = await supabase
      .from("orders")
      .update({ status, updated_at: new Date().toISOString() })
      .in("id", ids);
    if (!error) {
      setOrders((prev) =>
        prev.map((o) => (selectedIds.has(o.id) ? { ...o, status } : o))
      );
      setSelectedIds(new Set());
      showNotice("success", `${ids.length}টি অর্ডারের স্ট্যাটাস ${status} করা হয়েছে।`);
    }
  };

  const deleteOrder = async (id: string) => {
    if (!confirm("এই অর্ডারটি কি স্থায়ীভাবে মুছে ফেলতে চাও?")) return;
    const supabase = getSupabaseBrowser();
    const { error } = await supabase.from("orders").delete().eq("id", id);
    if (!error) {
      setOrders((prev) => prev.filter((o) => o.id !== id));
    }
  };

  const sendToCourier = async (
    courier: "pathao" | "steadfast",
    orderIds: string[]
  ) => {
    if (orderIds.length === 0) return;
    const supabase = getSupabaseBrowser();
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;
    if (!token) {
      showNotice("error", "আবার লগইন করুন।");
      return;
    }

    setSendingCourierIds((prev) => {
      const next = new Set(prev);
      orderIds.forEach((id) => next.add(id));
      return next;
    });

    const label = courier === "pathao" ? "Pathao" : "Steadfast";

    try {
      const res = await fetch(`/api/courier/${courier}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ order_ids: orderIds }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        const firstErr =
          data.message ||
          data.results?.find((r: { ok: boolean }) => !r.ok)?.message ||
          `${label} কুরিয়ারে পাঠানো যায়নি।`;
        showNotice("error", firstErr);
      } else {
        showNotice(
          "success",
          `${data.success_count}/${data.total}টি অর্ডার সফলভাবে ${label} কুরিয়ারে পাঠানো হয়েছে!`
        );
        await loadAll();
      }
    } catch (err: unknown) {
      showNotice(
        "error",
        err instanceof Error ? err.message : "কুরিয়ার এরর হয়েছে।"
      );
    } finally {
      setSendingCourierIds((prev) => {
        const next = new Set(prev);
        orderIds.forEach((id) => next.delete(id));
        return next;
      });
    }
  };

  const checkCourierStatus = async (order: Order) => {
    if (!order.courier_consignment_id) return;
    const supabase = getSupabaseBrowser();
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;
    if (!token) return;

    const courierSlug =
      (order.courier_name || "").toLowerCase() === "steadfast"
        ? "steadfast"
        : "pathao";

    setCheckingCid(order.id);
    try {
      const res = await fetch(
        `/api/courier/${courierSlug}?consignment_id=${encodeURIComponent(
          order.courier_consignment_id
        )}&order_id=${encodeURIComponent(order.id)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();
      if (res.ok && data.ok) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === order.id
              ? {
                  ...o,
                  courier_status: data.delivery_status,
                  status: (data.order_status as OrderStatus) || o.status,
                }
              : o
          )
        );
        showNotice(
          "success",
          `অর্ডার ${order.order_number} (${order.courier_name || "Pathao"}) স্ট্যাটাস: ${data.delivery_status}`
        );
      } else {
        showNotice("error", data.message || "স্ট্যাটাস আনা যায়নি।");
      }
    } finally {
      setCheckingCid(null);
    }
  };

  const convertIncompleteToOrder = async (lead: IncompleteOrder) => {
    setConvertingId(lead.id);
    try {
      const supabase = getSupabaseBrowser();
      const orderNumber = generateOrderNumber();
      const deliveryCharge =
        lead.delivery_area === "outside_dhaka"
          ? settings.outside_dhaka_charge
          : settings.inside_dhaka_charge;
      const subtotal = lead.subtotal || lead.total || 0;
      const total = lead.total || subtotal + deliveryCharge;

      const { error: insErr } = await supabase.from("orders").insert({
        order_number: orderNumber,
        source: lead.source || "store",
        landing_page_slug: lead.landing_page_slug,
        customer_name: lead.customer_name || "Customer",
        customer_phone: lead.customer_phone,
        customer_address: lead.customer_address || "ঠিকানা ফোনে কনফার্ম করুন",
        customer_ip: lead.customer_ip,
        delivery_area: lead.delivery_area || "inside_dhaka",
        delivery_charge: deliveryCharge,
        subtotal,
        total,
        payment_method: "cod",
        items: lead.items || [],
        note: lead.note || "ইনকমপ্লিট লিড থেকে কনভার্ট করা",
        status: "confirmed",
      });

      if (insErr) throw insErr;

      await supabase
        .from("incomplete_orders")
        .update({ status: "converted", updated_at: new Date().toISOString() })
        .eq("id", lead.id);

      showNotice(
        "success",
        `ইনকমপ্লিট লিড সফলভাবে অর্ডার ${orderNumber}-এ কনভার্ট হয়েছে!`
      );
      await loadAll();
      setActiveTab("orders");
    } catch (err: unknown) {
      showNotice(
        "error",
        err instanceof Error ? err.message : "কনভার্ট করা যায়নি।"
      );
    } finally {
      setConvertingId(null);
    }
  };

  const deleteIncomplete = async (id: string) => {
    const supabase = getSupabaseBrowser();
    await supabase.from("incomplete_orders").delete().eq("id", id);
    setIncompleteOrders((prev) => prev.filter((i) => i.id !== id));
  };

  const printInvoice = (order: Order) => {
    const itemsHtml = (order.items || [])
      .map(
        (i, idx) => `
      <tr>
        <td style="padding:8px;border-bottom:1px solid #e2e8f0;">${idx + 1}. ${escapeHtml(
          i.name
        )}${i.variant ? ` (${escapeHtml(i.variant)})` : ""}</td>
        <td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:center;">${
          i.qty
        }</td>
        <td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right;">৳${Number(
          i.price
        ).toLocaleString()}</td>
      </tr>`
      )
      .join("");

    const win = window.open("", "_blank", "width=760,height=900");
    if (!win) return;
    win.document.write(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>Invoice ${escapeHtml(order.order_number)}</title>
<style>
  body{font-family:system-ui,-apple-system,sans-serif;color:#0f172a;padding:28px;max-width:700px;margin:0 auto;}
  .top{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #0f172a;padding-bottom:14px;margin-bottom:20px;}
  .brand{font-size:24px;font-weight:800;color:#047857;}
  .box{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px;margin-bottom:18px;font-size:14px;line-height:1.6;}
  table{width:100%;border-collapse:collapse;font-size:14px;}
  th{background:#f1f5f9;padding:9px;text-align:left;font-size:12px;text-transform:uppercase;}
  .totals{margin-top:16px;margin-left:auto;width:260px;font-size:14px;}
  .totals div{display:flex;justify-content:space-between;padding:4px 0;}
  .grand{border-top:2px solid #0f172a;font-size:18px;font-weight:800;margin-top:6px;padding-top:8px!important;}
  @media print {.no-print{display:none;}}
</style>
</head>
<body>
  <div class="top">
    <div>
      <div class="brand">${escapeHtml(settings.shop_name)}</div>
      <div style="font-size:12px;color:#475569;margin-top:4px;">${escapeHtml(
        settings.phone
      )} • ${escapeHtml(settings.address)}</div>
    </div>
    <div style="text-align:right;">
      <div style="font-size:18px;font-weight:800;">INVOICE</div>
      <div style="font-family:monospace;font-weight:700;">#${escapeHtml(
        order.order_number
      )}</div>
      <div style="font-size:12px;color:#475569;">${new Date(
        order.created_at
      ).toLocaleString("en-BD")}</div>
    </div>
  </div>
  <div class="box">
    <strong>Customer:</strong> ${escapeHtml(order.customer_name)}<br/>
    <strong>Phone:</strong> ${escapeHtml(order.customer_phone)}<br/>
    <strong>Address:</strong> ${escapeHtml(order.customer_address)} (${
      order.delivery_area === "inside_dhaka" ? "Inside Dhaka" : "Outside Dhaka"
    })<br/>
    ${
      order.courier_consignment_id
        ? `<strong>${escapeHtml(order.courier_name || "Pathao")} Consignment:</strong> #${escapeHtml(
            order.courier_consignment_id
          )}${
            order.courier_tracking_code &&
            order.courier_tracking_code !== order.courier_consignment_id
              ? ` | Tracking: ${escapeHtml(order.courier_tracking_code)}`
              : ""
          }<br/>`
        : ""
    }
    ${order.note ? `<strong>Note:</strong> ${escapeHtml(order.note)}` : ""}
  </div>
  <table>
    <thead><tr><th>Product</th><th style="text-align:center;">Qty</th><th style="text-align:right;">Price</th></tr></thead>
    <tbody>${itemsHtml}</tbody>
  </table>
  <div class="totals">
    <div><span>Subtotal</span><span>৳${Number(
      order.subtotal
    ).toLocaleString()}</span></div>
    <div><span>Delivery Charge</span><span>৳${Number(
      order.delivery_charge
    ).toLocaleString()}</span></div>
    <div class="grand"><span>COD Payable</span><span>৳${Number(
      order.total
    ).toLocaleString()}</span></div>
  </div>
  <div class="no-print" style="margin-top:28px;text-align:center;">
    <button onclick="window.print()" style="background:#059669;color:#fff;border:none;padding:10px 24px;border-radius:8px;font-weight:700;cursor:pointer;">Print Invoice</button>
  </div>
</body>
</html>`);
    win.document.close();
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredOrders.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredOrders.map((o) => o.id)));
    }
  };

  return (
    <AdminShell
      title="প্রো অর্ডার ম্যানেজমেন্ট"
      subtitle="অর্ডার, ইনকমপ্লিট লিড, ১-ক্লিক Pathao (Primary) ও Steadfast কুরিয়ার ডিসপ্যাচ এবং ইনভয়েস প্রিন্ট"
      action={
        <div className="flex items-center gap-2">
          <Link
            href="/admin/settings"
            className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 sm:inline-flex"
          >
            <Truck className="h-3.5 w-3.5 text-emerald-600" />
            <span>কুরিয়ার API সেটআপ</span>
          </Link>
          <button
            onClick={loadAll}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            <RefreshCw className="h-3.5 w-3.5" /> রিফ্রেশ
          </button>
        </div>
      }
    >
      {/* Top KPI Summary Strip */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold text-slate-500">মোট অর্ডার</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {stats.total}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
          <p className="text-[11px] font-bold text-amber-800">পেন্ডিং</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-700">
            {stats.pending}
          </p>
        </div>
        <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4">
          <p className="text-[11px] font-bold text-blue-800">কনফার্মড</p>
          <p className="mt-1 text-2xl font-extrabold text-blue-700">
            {stats.confirmed}
          </p>
        </div>
        <div className="rounded-2xl border border-purple-200 bg-purple-50/60 p-4">
          <p className="text-[11px] font-bold text-purple-800">কুরিয়ারে</p>
          <p className="mt-1 text-2xl font-extrabold text-purple-700">
            {stats.shipped}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
          <p className="text-[11px] font-bold text-emerald-800">মোট বিক্রি</p>
          <p className="mt-1 text-xl font-extrabold text-emerald-700">
            {formatBDT(stats.revenue)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab("incomplete")}
          className="rounded-2xl border border-rose-200 bg-rose-50/80 p-4 text-left transition hover:bg-rose-100/80"
        >
          <p className="text-[11px] font-bold text-rose-700">ইনকমপ্লিট লিড</p>
          <p className="mt-1 text-2xl font-extrabold text-rose-600">
            {stats.incomplete}
          </p>
        </button>
      </div>

      {/* Status Notice Banner */}
      {banner ? (
        <div
          className={`mb-5 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-bold ${
            banner.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {banner.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
          )}
          <span>{banner.text}</span>
        </div>
      ) : null}

      {/* Main Mode Tabs + Search */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
              activeTab === "orders"
                ? "bg-slate-900 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <ShoppingCart className="h-4 w-4" />
            <span>সব অর্ডার ({orders.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("incomplete")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
              activeTab === "incomplete"
                ? "bg-rose-600 text-white shadow-xs"
                : "text-rose-700 hover:bg-rose-50"
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>ইনকমপ্লিট অর্ডার ({incompleteOrders.length})</span>
          </button>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="নাম, ফোন, অর্ডার #, IP বা Consignment..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {activeTab === "orders" ? (
        <>
          {/* Status Filter Pills + Bulk Action Bar */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {STATUSES.map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize transition ${
                    statusFilter === st
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {st === "all" ? `সব (${orders.length})` : st}
                </button>
              ))}
            </div>

            {filteredOrders.length > 0 ? (
              <button
                type="button"
                onClick={toggleSelectAll}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900"
              >
                {selectedIds.size === filteredOrders.length ? (
                  <CheckSquare className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Square className="h-4 w-4" />
                )}
                <span>সব সিলেক্ট ({selectedIds.size})</span>
              </button>
            ) : null}
          </div>

          {/* Bulk Action Toolbar */}
          {selectedIds.size > 0 ? (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3">
              <span className="text-xs font-extrabold text-emerald-950 sm:text-sm">
                {selectedIds.size}টি অর্ডার সিলেক্ট করা হয়েছে
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => bulkUpdateStatus("confirmed")}
                  className="rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-blue-700"
                >
                  Confirmed করুন
                </button>
                <button
                  type="button"
                  onClick={() =>
                    sendToCourier("pathao", Array.from(selectedIds))
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-rose-700"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>সিলেক্টেড সব Pathao-তে পাঠান (Primary)</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    sendToCourier("steadfast", Array.from(selectedIds))
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                >
                  <Truck className="h-3.5 w-3.5" />
                  <span>Steadfast</span>
                </button>
              </div>
            </div>
          ) : null}

          {loading ? (
            <div className="rounded-2xl bg-white p-12 text-center text-sm text-slate-500">
              অর্ডার লোড হচ্ছে...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
              কোনো অর্ডার পাওয়া যায়নি।
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const meta =
                  ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
                const phoneDigits = order.customer_phone.replace(/[^0-9]/g, "");
                const waPhone = phoneDigits.startsWith("0")
                  ? `88${phoneDigits}`
                  : phoneDigits;
                const isSelected = selectedIds.has(order.id);
                const isSending = sendingCourierIds.has(order.id);

                return (
                  <div
                    key={order.id}
                    className={`rounded-2xl border bg-white p-5 shadow-xs transition ${
                      isSelected
                        ? "border-emerald-500 ring-2 ring-emerald-500/15"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {/* Top Header */}
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => toggleSelect(order.id)}
                          className="mt-0.5 text-slate-400 hover:text-emerald-600"
                        >
                          {isSelected ? (
                            <CheckSquare className="h-5 w-5 text-emerald-600" />
                          ) : (
                            <Square className="h-5 w-5" />
                          )}
                        </button>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-extrabold text-slate-900">
                              {order.order_number}
                            </span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${meta.color}`}
                            >
                              {meta.label}
                            </span>
                            {order.source === "landing_page" ? (
                              <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-bold text-purple-700">
                                LP: /offer/{order.landing_page_slug}
                              </span>
                            ) : (
                              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                                Main Store
                              </span>
                            )}
                            {order.customer_ip ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-500">
                                <Globe className="h-3 w-3" />
                                {order.customer_ip}
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-1 text-xs text-slate-400">
                            {new Date(order.created_at).toLocaleString("en-BD")}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => printInvoice(order)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                          title="Print Invoice"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          <span>ইনভয়েস</span>
                        </button>

                        <select
                          value={order.status}
                          onChange={(e) =>
                            updateStatus(
                              order.id,
                              e.target.value as OrderStatus
                            )
                          }
                          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 outline-none focus:border-emerald-500"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>

                        <button
                          onClick={() => deleteOrder(order.id)}
                          className="rounded-xl p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete Order"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Body Grid */}
                    <div className="mt-4 grid gap-4 text-sm md:grid-cols-12">
                      {/* Customer Info */}
                      <div className="space-y-1.5 md:col-span-4">
                        <p className="font-extrabold text-slate-900">
                          {order.customer_name}
                        </p>
                        <p className="font-mono text-xs font-bold text-slate-700">
                          {order.customer_phone}
                        </p>
                        <p className="text-xs leading-relaxed text-slate-600">
                          {order.customer_address}{" "}
                          <span className="font-semibold text-slate-800">
                            (
                            {order.delivery_area === "inside_dhaka"
                              ? "ঢাকার ভেতরে"
                              : "ঢাকার বাইরে"}
                            )
                          </span>
                        </p>
                        {order.note ? (
                          <p className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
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

                      {/* Ordered Items */}
                      <div className="space-y-2 md:col-span-4">
                        <p className="flex items-center gap-1 text-[11px] font-extrabold uppercase text-slate-400">
                          <Package className="h-3.5 w-3.5" /> প্রোডাক্টসমূহ
                        </p>
                        <div className="space-y-1.5">
                          {(order.items || []).map((item, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-2 text-xs"
                            >
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="h-9 w-9 shrink-0 rounded-lg object-cover bg-white"
                                />
                              ) : null}
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-bold text-slate-800">
                                  {item.name}
                                </p>
                                <p className="text-slate-500">
                                  Qty: {item.qty} × {formatBDT(item.price)}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Billing + 1-Click Steadfast Courier */}
                      <div className="flex flex-col justify-between space-y-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 md:col-span-4">
                        <div className="flex items-baseline justify-between">
                          <span className="text-xs font-semibold text-slate-500">
                            COD মোট বিল (ডেলিভারি {formatBDT(order.delivery_charge)})
                          </span>
                          <span className="text-xl font-extrabold text-emerald-700">
                            {formatBDT(order.total)}
                          </span>
                        </div>

                        {order.courier_consignment_id ? (
                          <div
                            className={`space-y-2 rounded-xl border p-2.5 text-xs ${
                              (order.courier_name || "").toLowerCase() ===
                              "pathao"
                                ? "border-rose-200 bg-rose-50/70"
                                : "border-purple-200 bg-purple-50/70"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span
                                className={`font-extrabold ${
                                  (order.courier_name || "").toLowerCase() ===
                                  "pathao"
                                    ? "text-rose-900"
                                    : "text-purple-900"
                                }`}
                              >
                                🚚 {order.courier_name || "Pathao"}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                                  (order.courier_name || "").toLowerCase() ===
                                  "pathao"
                                    ? "bg-rose-200 text-rose-900"
                                    : "bg-purple-200 text-purple-900"
                                }`}
                              >
                                {order.courier_status || "Pending"}
                              </span>
                            </div>
                            <p className="font-mono text-[11px] text-slate-700">
                              CID: #{order.courier_consignment_id}
                              {order.courier_tracking_code &&
                              order.courier_tracking_code !==
                                order.courier_consignment_id
                                ? ` • Track: ${order.courier_tracking_code}`
                                : ""}
                            </p>
                            <button
                              type="button"
                              disabled={checkingCid === order.id}
                              onClick={() => checkCourierStatus(order)}
                              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-800 ring-1 ring-slate-200 hover:bg-slate-100"
                            >
                              {checkingCid === order.id ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <RefreshCw className="h-3 w-3" />
                              )}
                              <span>লাইভ ডেলিভারি স্ট্যাটাস চেক করুন</span>
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <button
                              type="button"
                              disabled={
                                isSending || order.status === "cancelled"
                              }
                              onClick={() => sendToCourier("pathao", [order.id])}
                              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-rose-700 disabled:opacity-50"
                            >
                              {isSending ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Truck className="h-4 w-4" />
                              )}
                              <span>Pathao কুরিয়ারে পাঠান (Primary)</span>
                            </button>
                            <button
                              type="button"
                              disabled={
                                isSending || order.status === "cancelled"
                              }
                              onClick={() =>
                                sendToCourier("steadfast", [order.id])
                              }
                              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
                            >
                              <span>অথবা Steadfast-এ পাঠান</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : (
        /* Incomplete Orders Tab */
        <div>
          <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50/70 p-4 text-xs text-rose-900">
            <strong>ইনকমপ্লিট অর্ডার রিকভারি:</strong> কাস্টমার অর্ডার ফর্মে
            মোবাইল নাম্বার লিখে অর্ডার কনফার্ম না করে বের হয়ে গেলে সেগুলো
            অটোমেটিক এখানে জমা হয়। এখান থেকে কল/WhatsApp করে কনফার্ম হলে ১
            ক্লিকে <strong>অর্ডারে কনভার্ট</strong> করে নিন!
          </div>

          {loading ? (
            <div className="rounded-2xl bg-white p-12 text-center text-sm text-slate-500">
              লোড হচ্ছে...
            </div>
          ) : filteredIncomplete.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
              এখনো কোনো ইনকমপ্লিট অর্ডার লিড নেই।
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredIncomplete.map((lead) => {
                const phoneDigits = lead.customer_phone.replace(/[^0-9]/g, "");
                const waPhone = phoneDigits.startsWith("0")
                  ? `88${phoneDigits}`
                  : phoneDigits;
                const firstItem = lead.items?.[0]?.name || "প্রোডাক্ট";
                const recoveryMsg = encodeURIComponent(
                  `আসসালামু আলাইকুম ${
                    lead.customer_name || ""
                  }, আপনি ${settings.shop_name}-এ "${firstItem}" অর্ডার করতে গিয়ে অসম্পূর্ণ রেখেছিলেন। অর্ডারটি কি কনফার্ম করে দেবো?`
                );

                return (
                  <div
                    key={lead.id}
                    className="flex flex-col justify-between rounded-2xl border border-rose-200/80 bg-white p-5 shadow-xs"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-extrabold text-rose-700">
                          Incomplete Lead
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(lead.updated_at).toLocaleString("en-BD")}
                        </span>
                      </div>

                      <div className="mt-3 space-y-1 text-sm">
                        <p className="font-extrabold text-slate-900">
                          {lead.customer_name || "(নাম লেখেনি)"}
                        </p>
                        <p className="font-mono text-sm font-extrabold text-emerald-700">
                          {lead.customer_phone}
                        </p>
                        <p className="text-xs text-slate-600">
                          {lead.customer_address || "(ঠিকানা এখনো লেখেনি)"}
                        </p>
                        <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-slate-500">
                          <span>
                            সোর্স:{" "}
                            {lead.source === "landing_page"
                              ? `/offer/${lead.landing_page_slug}`
                              : "Main Store"}
                          </span>
                          {lead.customer_ip ? (
                            <span className="font-mono">
                              IP: {lead.customer_ip}
                            </span>
                          ) : null}
                        </div>
                      </div>

                      {lead.items && lead.items.length > 0 ? (
                        <div className="mt-3 rounded-xl bg-slate-50 p-2.5 text-xs text-slate-700">
                          {lead.items.map((item, i) => (
                            <div key={i} className="flex justify-between gap-2">
                              <span className="truncate font-semibold">
                                {item.name} × {item.qty}
                              </span>
                              <span className="shrink-0 font-bold">
                                {formatBDT(item.price)}
                              </span>
                            </div>
                          ))}
                          <div className="mt-1.5 flex justify-between border-t border-slate-200 pt-1.5 font-extrabold text-slate-900">
                            <span>আনুমানিক মোট</span>
                            <span className="text-emerald-700">
                              {formatBDT(lead.total)}
                            </span>
                          </div>
                        </div>
                      ) : null}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3.5">
                      <a
                        href={`tel:${lead.customer_phone}`}
                        className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-200"
                      >
                        <Phone className="h-3.5 w-3.5 text-emerald-600" /> কল
                      </a>
                      <a
                        href={`https://wa.me/${waPhone}?text=${recoveryMsg}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                      </a>
                      <button
                        type="button"
                        disabled={convertingId === lead.id}
                        onClick={() => convertIncompleteToOrder(lead)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-60"
                      >
                        {convertingId === lead.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <UserPlus className="h-3.5 w-3.5" />
                        )}
                        <span>অর্ডারে কনভার্ট করুন</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteIncomplete(lead.id)}
                        className="rounded-xl bg-rose-50 px-2.5 py-2 text-rose-600 hover:bg-rose-100"
                        title="Delete lead"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
