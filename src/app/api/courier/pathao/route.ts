import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { AdminIntegrations, Order } from "@/types/database";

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

async function issuePathaoToken(
  integration: AdminIntegrations
): Promise<{ token?: string; error?: string; baseUrl: string }> {
  const baseUrl = (
    integration.pathao_base_url || "https://api-hermes.pathao.com"
  ).replace(/\/+$/, "");

  if (
    !integration.pathao_client_id?.trim() ||
    !integration.pathao_client_secret?.trim() ||
    !integration.pathao_username?.trim() ||
    !integration.pathao_password?.trim()
  ) {
    return {
      baseUrl,
      error:
        "আগে অ্যাডমিন → শপ সেটিংস (/admin/settings) থেকে Pathao Client ID, Client Secret, Username এবং Password সেভ করুন!",
    };
  }

  const res = await fetch(`${baseUrl}/aladdin/api/v1/issue-token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      client_id: integration.pathao_client_id.trim(),
      client_secret: integration.pathao_client_secret.trim(),
      username: integration.pathao_username.trim(),
      password: integration.pathao_password.trim(),
      grant_type: "password",
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.access_token) {
    return {
      baseUrl,
      error:
        data?.message ||
        `Pathao লগইন ব্যর্থ হয়েছে (${res.status}) — Client ID, Secret, Email ও Password ঠিক আছে কিনা চেক করুন।`,
    };
  }

  return { baseUrl, token: String(data.access_token) };
}

async function fetchPathaoStores(baseUrl: string, token: string) {
  const res = await fetch(`${baseUrl}/aladdin/api/v1/stores`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  });
  const data = await res.json().catch(() => ({}));
  const stores: {
    store_id: number;
    store_name: string;
    store_address?: string;
    is_default_store?: boolean;
  }[] = data?.data?.data || data?.data || [];
  return { ok: res.ok, stores, message: data?.message };
}

// POST: Dispatch 1 or multiple orders to Pathao Courier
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

    if (intErr || !integration) {
      return NextResponse.json(
        {
          ok: false,
          message: "আগে শপ সেটিংস (/admin/settings) থেকে Pathao API সেটআপ করুন!",
        },
        { status: 400 }
      );
    }

    const auth = await issuePathaoToken(integration as AdminIntegrations);
    if (!auth.token) {
      return NextResponse.json(
        { ok: false, message: auth.error },
        { status: 400 }
      );
    }

    // Resolve store_id (use configured store_id or auto-fetch merchant default store)
    let storeId = Number(integration.pathao_store_id) || 0;
    if (!storeId) {
      const storeRes = await fetchPathaoStores(auth.baseUrl, auth.token);
      const picked =
        storeRes.stores.find((s) => s.is_default_store) || storeRes.stores[0];
      if (!picked?.store_id) {
        return NextResponse.json(
          {
            ok: false,
            message:
              "Pathao-তে কোনো অ্যাক্টিভ Store পাওয়া যায়নি! Pathao Merchant Panel-এ আগে একটি Store তৈরি করুন অথবা সেটিংসে Store ID বসান।",
          },
          { status: 400 }
        );
      }
      storeId = Number(picked.store_id);
      await supabase
        .from("admin_integrations")
        .update({ pathao_store_id: String(storeId) })
        .eq("id", 1);
    }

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
          status: order.courier_status || "Pending",
          message: "ইতিমধ্যে কুরিয়ারে পাঠানো হয়েছে",
        });
        continue;
      }

      const itemQty = Math.max(
        1,
        (order.items || []).reduce((s, i) => s + (Number(i.qty) || 1), 0)
      );
      const itemDesc =
        (order.items || [])
          .map((i) => `${i.name} x${i.qty}`)
          .join(", ")
          .slice(0, 200) || "E-commerce Parcel";

      // Pathao requires recipient_address >= 10 chars
      let address = (order.customer_address || "").trim();
      if (address.length < 10) {
        address = `${address}, ${
          order.delivery_area === "inside_dhaka"
            ? "Dhaka, Bangladesh"
            : "Bangladesh"
        }`;
      }

      try {
        const pRes = await fetch(`${auth.baseUrl}/aladdin/api/v1/orders`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${auth.token}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            store_id: storeId,
            merchant_order_id: order.order_number,
            recipient_name: order.customer_name.trim(),
            recipient_phone: normalizeBDPhone(order.customer_phone),
            recipient_address: address,
            delivery_type: 48,
            item_type: 2,
            special_instruction: (order.note || "").trim().slice(0, 200),
            item_quantity: itemQty,
            item_weight: "0.5",
            item_description: itemDesc,
            amount_to_collect: Math.round(Number(order.total) || 0),
          }),
        });

        const pData = await pRes.json().catch(() => ({}));
        const cid = pData?.data?.consignment_id;

        if (pRes.ok && cid) {
          const consignmentId = String(cid);
          const orderStatus = String(pData?.data?.order_status || "Pending");

          await supabase
            .from("orders")
            .update({
              courier_name: "Pathao",
              courier_consignment_id: consignmentId,
              courier_tracking_code: consignmentId,
              courier_status: orderStatus,
              status: "shipped",
              updated_at: new Date().toISOString(),
            })
            .eq("id", order.id);

          results.push({
            order_id: order.id,
            order_number: order.order_number,
            ok: true,
            consignment_id: consignmentId,
            status: orderStatus,
          });
        } else {
          const errDetail = pData?.errors
            ? Object.values(pData.errors).flat().join(", ")
            : pData?.message;
          results.push({
            order_id: order.id,
            order_number: order.order_number,
            ok: false,
            message: errDetail || `Pathao API error (${pRes.status})`,
          });
        }
      } catch (err: unknown) {
        results.push({
          order_id: order.id,
          order_number: order.order_number,
          ok: false,
          message:
            err instanceof Error ? err.message : "Pathao নেটওয়ার্ক এরর",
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
        message: err instanceof Error ? err.message : "Pathao error",
      },
      { status: 500 }
    );
  }
}

// GET: action=stores (test & list Pathao stores) OR status check by consignment_id
export async function GET(req: NextRequest) {
  try {
    const supabase = createAuthedSupabase(req);
    if (!supabase) {
      return NextResponse.json(
        { ok: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { data: integration } = await supabase
      .from("admin_integrations")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (!integration) {
      return NextResponse.json(
        { ok: false, message: "Pathao API সেট করা নেই" },
        { status: 400 }
      );
    }

    const auth = await issuePathaoToken(integration as AdminIntegrations);
    if (!auth.token) {
      return NextResponse.json(
        { ok: false, message: auth.error },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action");

    if (action === "stores") {
      const storeRes = await fetchPathaoStores(auth.baseUrl, auth.token);
      return NextResponse.json({
        ok: storeRes.ok,
        stores: storeRes.stores,
        message: storeRes.ok
          ? `${storeRes.stores.length}টি Pathao Store পাওয়া গেছে!`
          : storeRes.message || "Store লিস্ট আনা যায়নি।",
      });
    }

    const cid = searchParams.get("consignment_id");
    const orderId = searchParams.get("order_id");
    if (!cid || !orderId) {
      return NextResponse.json(
        { ok: false, message: "Missing consignment_id or order_id" },
        { status: 400 }
      );
    }

    const infoRes = await fetch(
      `${auth.baseUrl}/aladdin/api/v1/orders/${encodeURIComponent(cid)}/info`,
      {
        headers: {
          Authorization: `Bearer ${auth.token}`,
          Accept: "application/json",
        },
      }
    );
    const infoData = await infoRes.json().catch(() => ({}));
    const orderStatus = infoData?.data?.order_status;

    if (!infoRes.ok || !orderStatus) {
      return NextResponse.json(
        { ok: false, message: infoData?.message || "স্ট্যাটাস আনা যায়নি" },
        { status: 400 }
      );
    }

    const statusStr = String(orderStatus);
    const lower = statusStr.toLowerCase();
    const updatePayload: Record<string, string> = {
      courier_status: statusStr,
      updated_at: new Date().toISOString(),
    };
    if (lower.includes("deliver") && !lower.includes("partial") && !lower.includes("fail")) {
      updatePayload.status = "delivered";
    } else if (lower.includes("cancel") || lower.includes("return")) {
      updatePayload.status = "cancelled";
    }

    await supabase.from("orders").update(updatePayload).eq("id", orderId);

    return NextResponse.json({
      ok: true,
      delivery_status: statusStr,
      order_status: updatePayload.status || null,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : "Error" },
      { status: 500 }
    );
  }
}
