import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase";

function extractClientIp(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  return (
    req.headers.get("x-real-ip")?.trim() ||
    req.headers.get("cf-connecting-ip")?.trim() ||
    ""
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const phoneDigits = String(body.customer_phone || "").replace(/[^0-9]/g, "");
    if (!body.session_key || phoneDigits.length < 10) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const supabase = createSupabaseServer();
    await supabase.rpc("upsert_incomplete_order", {
      p_session_key: String(body.session_key),
      p_source: body.source === "landing_page" ? "landing_page" : "store",
      p_landing_page_slug: body.landing_page_slug || null,
      p_customer_name: String(body.customer_name || ""),
      p_customer_phone: String(body.customer_phone || ""),
      p_customer_address: String(body.customer_address || ""),
      p_customer_ip: extractClientIp(req),
      p_delivery_area:
        body.delivery_area === "outside_dhaka"
          ? "outside_dhaka"
          : "inside_dhaka",
      p_subtotal: Number(body.subtotal) || 0,
      p_total: Number(body.total) || 0,
      p_items: Array.isArray(body.items) ? body.items : [],
      p_note: body.note || null,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
