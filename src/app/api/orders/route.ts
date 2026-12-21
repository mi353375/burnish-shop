import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase";
import { generateOrderNumber } from "@/lib/utils";

function extractClientIp(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const cfIp = req.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;
  return "unknown";
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const customerName = String(body.customer_name || "").trim();
    const customerPhone = String(body.customer_phone || "").trim();
    const customerAddress = String(body.customer_address || "").trim();

    if (!customerName || !customerPhone || !customerAddress) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "অনুগ্রহ করে আপনার নাম, মোবাইল নাম্বার এবং সম্পূর্ণ ঠিকানা দিন।",
        },
        { status: 400 }
      );
    }

    const digitsOnly = customerPhone.replace(/[^0-9]/g, "");
    if (digitsOnly.length < 10) {
      return NextResponse.json(
        {
          ok: false,
          message: "অনুগ্রহ করে সঠিক ১১ ডিজিটের মোবাইল নাম্বার দিন (01XXXXXXXXX)।",
        },
        { status: 400 }
      );
    }

    const orderNumber = body.order_number || generateOrderNumber();
    const clientIp = extractClientIp(req);
    const supabase = createSupabaseServer();

    const { data, error } = await supabase.rpc("create_protected_order", {
      p_order_number: orderNumber,
      p_source: body.source === "landing_page" ? "landing_page" : "store",
      p_landing_page_slug: body.landing_page_slug || null,
      p_customer_name: customerName,
      p_customer_phone: customerPhone,
      p_customer_address: customerAddress,
      p_customer_ip: clientIp,
      p_delivery_area:
        body.delivery_area === "outside_dhaka"
          ? "outside_dhaka"
          : "inside_dhaka",
      p_delivery_charge: Number(body.delivery_charge) || 0,
      p_subtotal: Number(body.subtotal) || 0,
      p_total: Number(body.total) || 0,
      p_items: Array.isArray(body.items) ? body.items : [],
      p_note: body.note || null,
      p_session_key: body.session_key || null,
    });

    if (error) {
      return NextResponse.json(
        { ok: false, message: error.message },
        { status: 500 }
      );
    }

    if (data && data.ok === false) {
      return NextResponse.json(data, { status: 409 });
    }

    return NextResponse.json({
      ok: true,
      order_number: data?.order_number || orderNumber,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        ok: false,
        message:
          err instanceof Error
            ? err.message
            : "অর্ডার সাবমিট করতে সমস্যা হয়েছে।",
      },
      { status: 500 }
    );
  }
}
