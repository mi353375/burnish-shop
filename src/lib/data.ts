import { createSupabaseServer, isSupabaseConfigured } from "./supabase";
import { DEMO_LANDING_PAGES, DEMO_PRODUCTS, DEMO_SETTINGS } from "./demo-data";
import { LandingPage, Product, SiteSettings } from "@/types/database";

export async function getSiteSettings(): Promise<{
  settings: SiteSettings;
  isLiveDb: boolean;
}> {
  if (!isSupabaseConfigured) {
    return { settings: DEMO_SETTINGS, isLiveDb: false };
  }
  try {
    const supabase = createSupabaseServer();
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) {
      return { settings: DEMO_SETTINGS, isLiveDb: false };
    }
    return {
      settings: {
        ...DEMO_SETTINGS,
        ...data,
        tiktok_pixel_id: data.tiktok_pixel_id || "",
        facebook_pixel_id: data.facebook_pixel_id || "",
      } as SiteSettings,
      isLiveDb: true,
    };
  } catch {
    return { settings: DEMO_SETTINGS, isLiveDb: false };
  }
}

export async function getActiveProducts(): Promise<{
  products: Product[];
  isLiveDb: boolean;
}> {
  if (!isSupabaseConfigured) {
    return { products: DEMO_PRODUCTS, isLiveDb: false };
  }
  try {
    const supabase = createSupabaseServer();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      return { products: DEMO_PRODUCTS, isLiveDb: false };
    }
    return {
      products: (data || []).map((p) => ({
        ...p,
        images: Array.isArray(p.images) ? p.images : [],
        variants: Array.isArray(p.variants) ? p.variants : [],
      })) as Product[],
      isLiveDb: true,
    };
  } catch {
    return { products: DEMO_PRODUCTS, isLiveDb: false };
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!isSupabaseConfigured) {
    return DEMO_PRODUCTS.find((p) => p.slug === slug) || null;
  }
  try {
    const supabase = createSupabaseServer();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();

    if (error) {
      return DEMO_PRODUCTS.find((p) => p.slug === slug) || null;
    }
    if (!data) return null;
    return {
      ...data,
      images: Array.isArray(data.images) ? data.images : [],
      variants: Array.isArray(data.variants) ? data.variants : [],
    } as Product;
  } catch {
    return DEMO_PRODUCTS.find((p) => p.slug === slug) || null;
  }
}

export async function getPublishedLandingPages(): Promise<LandingPage[]> {
  if (!isSupabaseConfigured) {
    return DEMO_LANDING_PAGES;
  }
  try {
    const supabase = createSupabaseServer();
    const { data, error } = await supabase
      .from("landing_pages")
      .select("*")
      .eq("is_published", true)
      .order("created_at", { ascending: false });

    if (error) {
      return DEMO_LANDING_PAGES;
    }
    return (data || []) as LandingPage[];
  } catch {
    return DEMO_LANDING_PAGES;
  }
}

export async function getLandingPageBySlug(
  slug: string
): Promise<LandingPage | null> {
  if (!isSupabaseConfigured) {
    return DEMO_LANDING_PAGES.find((lp) => lp.slug === slug) || null;
  }
  try {
    const supabase = createSupabaseServer();
    const { data, error } = await supabase
      .from("landing_pages")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error) {
      return DEMO_LANDING_PAGES.find((lp) => lp.slug === slug) || null;
    }
    return (data as LandingPage) || null;
  } catch {
    return DEMO_LANDING_PAGES.find((lp) => lp.slug === slug) || null;
  }
}
