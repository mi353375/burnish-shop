-- Add TikTok Pixel ID column to existing site_settings table
-- Run this once in Supabase Dashboard > SQL Editor
alter table public.site_settings
  add column if not exists tiktok_pixel_id text not null default '';
