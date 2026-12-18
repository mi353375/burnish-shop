"use client";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    ttq?: {
      page: () => void;
      track: (event: string, payload?: Record<string, unknown>, options?: Record<string, unknown>) => void;
      identify?: (payload: Record<string, unknown>) => void;
    };
  }
}

export interface TrackItem {
  id: string;
  name: string;
  price: number;
  qty: number;
  category?: string;
}

const CURRENCY = "BDT";

export function trackPageView(): void {
  if (typeof window === "undefined") return;
  try {
    if (typeof window.fbq === "function") {
      window.fbq("track", "PageView");
    }
    if (window.ttq && typeof window.ttq.page === "function") {
      window.ttq.page();
    }
  } catch {
    // ignore pixel errors
  }
}

export function trackViewContent(params: {
  id: string;
  name: string;
  price: number;
  category?: string;
}): void {
  if (typeof window === "undefined") return;
  const value = Number(params.price) || 0;
  try {
    if (typeof window.fbq === "function") {
      window.fbq("track", "ViewContent", {
        content_ids: [params.id],
        content_name: params.name,
        content_category: params.category || "General",
        content_type: "product",
        value,
        currency: CURRENCY,
      });
    }
    if (window.ttq && typeof window.ttq.track === "function") {
      window.ttq.track("ViewContent", {
        contents: [
          {
            content_id: params.id,
            content_type: "product",
            content_name: params.name,
            content_category: params.category || "General",
            quantity: 1,
            price: value,
          },
        ],
        value,
        currency: CURRENCY,
      });
    }
  } catch {
    // ignore pixel errors
  }
}

export function trackAddToCart(item: TrackItem): void {
  if (typeof window === "undefined") return;
  const value = (Number(item.price) || 0) * (Number(item.qty) || 1);
  try {
    if (typeof window.fbq === "function") {
      window.fbq("track", "AddToCart", {
        content_ids: [item.id],
        content_name: item.name,
        content_type: "product",
        contents: [
          {
            id: item.id,
            quantity: item.qty,
            item_price: item.price,
          },
        ],
        value,
        currency: CURRENCY,
      });
    }
    if (window.ttq && typeof window.ttq.track === "function") {
      window.ttq.track("AddToCart", {
        contents: [
          {
            content_id: item.id,
            content_type: "product",
            content_name: item.name,
            content_category: item.category || "General",
            quantity: item.qty,
            price: item.price,
          },
        ],
        value,
        currency: CURRENCY,
      });
    }
  } catch {
    // ignore pixel errors
  }
}

export function trackInitiateCheckout(params: {
  items: TrackItem[];
  total: number;
}): void {
  if (typeof window === "undefined") return;
  const value = Number(params.total) || 0;
  const numItems = params.items.reduce((s, i) => s + (i.qty || 1), 0);
  try {
    if (typeof window.fbq === "function") {
      window.fbq("track", "InitiateCheckout", {
        content_ids: params.items.map((i) => i.id),
        contents: params.items.map((i) => ({
          id: i.id,
          quantity: i.qty,
          item_price: i.price,
        })),
        num_items: numItems,
        content_type: "product",
        value,
        currency: CURRENCY,
      });
    }
    if (window.ttq && typeof window.ttq.track === "function") {
      window.ttq.track("InitiateCheckout", {
        contents: params.items.map((i) => ({
          content_id: i.id,
          content_type: "product",
          content_name: i.name,
          quantity: i.qty,
          price: i.price,
        })),
        value,
        currency: CURRENCY,
      });
    }
  } catch {
    // ignore pixel errors
  }
}

export function trackPurchase(params: {
  orderNumber: string;
  items: TrackItem[];
  total: number;
  customerPhone?: string;
}): void {
  if (typeof window === "undefined") return;
  const value = Number(params.total) || 0;
  const numItems = params.items.reduce((s, i) => s + (i.qty || 1), 0);
  try {
    if (typeof window.fbq === "function") {
      window.fbq(
        "track",
        "Purchase",
        {
          content_ids: params.items.map((i) => i.id),
          contents: params.items.map((i) => ({
            id: i.id,
            quantity: i.qty,
            item_price: i.price,
          })),
          content_type: "product",
          num_items: numItems,
          value,
          currency: CURRENCY,
        },
        { eventID: params.orderNumber }
      );
    }
    if (window.ttq && typeof window.ttq.track === "function") {
      if (params.customerPhone && typeof window.ttq.identify === "function") {
        const cleanPhone = params.customerPhone.replace(/[^0-9]/g, "");
        if (cleanPhone) {
          const e164 = cleanPhone.startsWith("0")
            ? `+88${cleanPhone}`
            : cleanPhone.startsWith("88")
              ? `+${cleanPhone}`
              : `+880${cleanPhone}`;
          window.ttq.identify({ phone_number: e164 });
        }
      }

      const ttPayload = {
        contents: params.items.map((i) => ({
          content_id: i.id,
          content_type: "product",
          content_name: i.name,
          quantity: i.qty,
          price: i.price,
        })),
        value,
        currency: CURRENCY,
      };

      window.ttq.track("PlaceAnOrder", ttPayload, {
        event_id: `${params.orderNumber}-order`,
      });
      window.ttq.track("CompletePayment", ttPayload, {
        event_id: params.orderNumber,
      });
    }
  } catch {
    // ignore pixel errors
  }
}
