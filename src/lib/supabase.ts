import { createClient, SupabaseClient } from "@supabase/supabase-js";

function sanitizeSupabaseUrl(raw: string): string {
  const trimmed = (raw || "").trim();
  const match = trimmed.match(/https:\/\/[a-zA-Z0-9-]+\.supabase\.co/);
  if (match) return match[0];
  return trimmed.split(/\s+/)[0] || "";
}

function sanitizeKey(raw: string): string {
  return (raw || "").trim().split(/\s+/)[0] || "";
}

const supabaseUrl = sanitizeSupabaseUrl(
  process.env.NEXT_PUBLIC_SUPABASE_URL || ""
);
const supabaseAnonKey = sanitizeKey(
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let browserClient: SupabaseClient | null = null;

export function getSupabaseBrowser(): SupabaseClient {
  if (!browserClient) {
    browserClient = createClient(
      supabaseUrl || "https://placeholder.supabase.co",
      supabaseAnonKey || "placeholder-key",
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        },
      }
    );
  }
  return browserClient;
}

export function createSupabaseServer(): SupabaseClient {
  return createClient(
    supabaseUrl || "https://placeholder.supabase.co",
    supabaseAnonKey || "placeholder-key",
    {
      auth: {
        persistSession: false,
      },
    }
  );
}
