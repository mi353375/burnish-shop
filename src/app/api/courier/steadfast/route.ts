import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Order } from "@/types/database";

function sanitizeUrl(raw: string): string {
  const trimmed = (raw || "").trim();
  const match = trimmed.match(/https:\/\/[a-zA-Z0-9-]+\.supabase\.co/);
  return match ? match[0] : trimmed.split(/\s+/)[0] || "";
}

function createAuthedSupabase(req: NextRequest) {
  const authHeader = req.headers.get("authorization") || "";
  if (!authHeader.toLowerCase().startsWith("bearer ")) return null;
  const supabaseUrl = sanitizeUrl(process.env.NEXT_PUBLIC_SUPABASE_URL || "");
  const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "")
    .trim()
    .split(/\s+/)[0];
  return createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false },
  });
}

function normalizeBDPhone(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, "");
  if (digits.startsWith("880") && digits.length >= 13) {
    return "0" + digits.slice(3, 13);
  }
  if (digits.length === 10 && digits.startsWith("1")) {
    return "0" + digits;
  }
  return digits.slice(-11);
}

// POST: Dispatch 1 or multiple orders to Steadfast Courier
export async function POST(req: NextRequest) {
  try {
    const supabase = createAuthedSupabase(req);
    if (!supabase) {
      return NextResponse.json(
        { ok: false, message: "Unauthorized: Admin login required." },
        { status: 401 }
      );
    }

    const { data: userRes, error: userErr } = await supabase.auth.getUser();
    if (userErr || !userRes?.user) {
      return NextResponse.json(
        { ok: false, message: "সেশন এক্সপায়ার হয়েছে, আবার লগইন করুন।" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const orderIds: string[] = Array.isArray(body.order_ids)
      ? body.order_ids
      : body.order_id
        ? [body.order_id]
        : [];

    if (orderIds.length === 0) {
      return NextResponse.json(
        { ok: false, message: "কোনো অর্ডার সিলেক্ট করা হয়নি।" },
        { status: 400 }
      );
    }

    const { data: integration, error: intErr } = await supabase
      .from("admin_integrations")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (
      intErr ||
      !integration?.steadfast_api_key?.trim() ||
      !integration?.steadfast_secret_key?.trim()
    ) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "আগে অ্যাডমিন → শপ সেটিংস (/admin/settings) থেকে Steadfast API Key এবং Secret Key সেভ করুন!",
        },
        { status: 400 }
      );
    }

    const baseUrl = (
      integration.steadfast_base_url || "https://portal.packzy.com/api/v1"
    ).replace(/\/+$/, "");

    const { data: orders, error: ordersErr } = await supabase
      .from("orders")
      .select("*")
      .in("id", orderIds);

    if (ordersErr || !orders || orders.length === 0) {
      return NextResponse.json(
        { ok: false, message: "অর্ডার পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    const results: {
      order_id: string;
      order_number: string;
      ok: boolean;
      consignment_id?: string;
      tracking_code?: string;
      status?: string;
      message?: string;
    }[] = [];

    for (const order of orders as Order[]) {
      if (order.courier_consignment_id) {
        results.push({
          order_id: order.id,
          order_number: order.order_number,
          ok: true,
          consignment_id: order.courier_consignment_id,
          tracking_code: order.courier_tracking_code || "",
          status: order.courier_status || "in_review",
          message: "ইতিমধ্যে কুরিয়ারে পাঠানো হয়েছে",
        });
        continue;
      }

      const itemSummary = (order.items || [])
        .map((i) => `${i.name} x${i.qty}`)
        .join(", ");
      const fullNote = [order.note, itemSummary].filter(Boolean).join(" | ").slice(0, 250);

      try {
        const sfRes = await fetch(`${baseUrl}/create_order`, {
          method: "POST",
          headers: {
            "Api-Key": integration.steadfast_api_key.trim(),
            "Secret-Key": integration.steadfast_secret_key.trim(),
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            invoice: order.order_number,
            recipient_name: order.customer_name,
            recipient_phone: normalizeBDPhone(order.customer_phone),
            recipient_address: order.customer_address,
            cod_amount: Number(order.total) || 0,
            note: fullNote,
          }),
        });

        const sfData = await sfRes.json().catch(() => ({}));
        const consignment = sfData?.consignment;

        if (sfRes.ok && sfData?.status === 200 && consignment?.consignment_id) {
          const cid = String(consignment.consignment_id);
          const tracking = String(consignment.tracking_code || "");
          const cStatus = String(consignment.status || "in_review");

          await supabase
            .from("orders")
            .update({
              courier_name: "Steadfast",
              courier_consignment_id: cid,
              courier_tracking_code: tracking,
              courier_status: cStatus,
              status: "shipped",
              updated_at: new Date().toISOString(),
            })
            .eq("id", order.id);

          results.push({
            order_id: order.id,
            order_number: order.order_number,
            ok: true,
            consignment_id: cid,
            tracking_code: tracking,
            status: cStatus,
          });
        } else {
          results.push({
            order_id: order.id,
            order_number: order.order_number,
            ok: false,
            message:
              sfData?.message ||
              (sfData?.errors ? JSON.stringify(sfData.errors) : null) ||
              `Steadfast API error (${sfRes.status})`,
          });
        }
      } catch (err: unknown) {
        results.push({
          order_id: order.id,
          order_number: order.order_number,
          ok: false,
          message:
            err instanceof Error ? err.message : "Steadfast নেটওয়ার্ক এরর",
        });
      }
    }

    const successCount = results.filter((r) => r.ok).length;
    return NextResponse.json({
      ok: successCount > 0,
      success_count: successCount,
      total: results.length,
      results,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        ok: false,
        message: err instanceof Error ? err.message : "Courier error",
      },
      { status: 500 }
    );
  }
}

// GET: Refresh live delivery status from Steadfast for a consignment
export async function GET(req: NextRequest) {
  try {
    const supabase = createAuthedSupabase(req);
    if (!supabase) {
      return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const cid = searchParams.get("consignment_id");
    const orderId = searchParams.get("order_id");
    if (!cid || !orderId) {
      return NextResponse.json(
        { ok: false, message: "Missing consignment_id or order_id" },
        { status: 400 }
      );
    }

    const { data: integration } = await supabase
      .from("admin_integrations")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (!integration?.steadfast_api_key || !integration?.steadfast_secret_key) {
      return NextResponse.json(
        { ok: false, message: "Steadfast API Key সেট করা নেই" },
        { status: 400 }
      );
    }

    const baseUrl = (
      integration.steadfast_base_url || "https://portal.packzy.com/api/v1"
    ).replace(/\/+$/, "");

    const sfRes = await fetch(
      `${baseUrl}/status_by_cid/${encodeURIComponent(cid)}`,
      {
        headers: {
          "Api-Key": integration.steadfast_api_key.trim(),
          "Secret-Key": integration.steadfast_secret_key.trim(),
        },
      }
    );
    const sfData = await sfRes.json().catch(() => ({}));
    const deliveryStatus = sfData?.delivery_status;

    if (!sfRes.ok || !deliveryStatus) {
      return NextResponse.json(
        { ok: false, message: sfData?.message || "স্ট্যাটাস আনা যায়নি" },
        { status: 400 }
      );
    }

    const updatePayload: Record<string, string> = {
      courier_status: String(deliveryStatus),
      updated_at: new Date().toISOString(),
    };
    if (deliveryStatus === "delivered") {
      updatePayload.status = "delivered";
    } else if (deliveryStatus === "cancelled") {
      updatePayload.status = "cancelled";
    }

    await supabase.from("orders").update(updatePayload).eq("id", orderId);

    return NextResponse.json({
      ok: true,
      delivery_status: deliveryStatus,
      order_status: updatePayload.status || null,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : "Error" },
      { status: 500 }
    );
  }
}
