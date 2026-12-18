-- ============================================================
-- Barnish-Shop Complete Supabase Database Schema
-- Run this entire script once in Supabase Dashboard > SQL Editor
-- ============================================================

-- 1. Site Settings (single row id = 1)
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  shop_name text not null default 'Barnish-Shop',
  tagline text not null default 'সেরা কোয়ালিটির প্রোডাক্ট, সারাদেশে দ্রুত হোম ডেলিভারি',
  announcement_text text not null default 'সারাদেশে ক্যাশ অন ডেলিভারি! আজই অর্ডার করুন নিশ্চিন্তে।',
  phone text not null default '01700-000000',
  whatsapp text not null default '8801700000000',
  address text not null default 'Dhaka, Bangladesh',
  inside_dhaka_charge integer not null default 70,
  outside_dhaka_charge integer not null default 130,
  bkash_number text not null default '',
  nagad_number text not null default '',
  facebook_pixel_id text not null default '',
  tiktok_pixel_id text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id) values (1)
on conflict (id) do nothing;

-- 2. Products Table
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category text not null default 'General',
  price integer not null check (price >= 0),
  compare_price integer check (compare_price is null or compare_price >= 0),
  stock integer not null default 50,
  short_description text not null default '',
  description text not null default '',
  images text[] not null default '{}',
  variants jsonb not null default '[]'::jsonb,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_slug on public.products (slug);
create index if not exists idx_products_category on public.products (category);
create index if not exists idx_products_active on public.products (is_active);

-- 3. Dynamic Landing Pages Table (/offer/[slug])
create table if not exists public.landing_pages (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  product_id uuid references public.products(id) on delete set null,
  theme_color text not null default 'emerald',
  hero_badge text not null default 'সীমিত সময়ের স্পেশাল অফার',
  hero_headline text not null,
  hero_subheadline text not null default '',
  hero_image text not null default '',
  video_url text not null default '',
  offer_price integer not null check (offer_price >= 0),
  regular_price integer check (regular_price is null or regular_price >= 0),
  cta_text text not null default 'এখনই অর্ডার করুন',
  countdown_hours integer not null default 24,
  features jsonb not null default '[]'::jsonb,
  gallery_images text[] not null default '{}',
  packages jsonb not null default '[]'::jsonb,
  reviews jsonb not null default '[]'::jsonb,
  faqs jsonb not null default '[]'::jsonb,
  delivery_inside_dhaka integer not null default 70,
  delivery_outside_dhaka integer not null default 130,
  is_published boolean not null default true,
  views_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_landing_pages_slug on public.landing_pages (slug);
create index if not exists idx_landing_pages_published on public.landing_pages (is_published);

-- 4. Orders Table
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  source text not null default 'store',
  landing_page_slug text,
  customer_name text not null,
  customer_phone text not null,
  customer_address text not null,
  delivery_area text not null default 'inside_dhaka',
  delivery_charge integer not null default 70,
  subtotal integer not null default 0,
  total integer not null default 0,
  payment_method text not null default 'cod',
  payment_trx_id text,
  payment_sender text,
  items jsonb not null default '[]'::jsonb,
  note text,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_created_at on public.orders (created_at desc);
create index if not exists idx_orders_status on public.orders (status);

-- 5. Enable Row Level Security (RLS)
alter table public.site_settings enable row level security;
alter table public.products enable row level security;
alter table public.landing_pages enable row level security;
alter table public.orders enable row level security;

-- Site Settings Policies
drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select
  using (true);

drop policy if exists "Authenticated admins manage site settings" on public.site_settings;
create policy "Authenticated admins manage site settings"
  on public.site_settings for all
  to authenticated
  using (true)
  with check (true);

-- Products Policies
drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
  on public.products for select
  using (is_active = true);

drop policy if exists "Authenticated admins manage products" on public.products;
create policy "Authenticated admins manage products"
  on public.products for all
  to authenticated
  using (true)
  with check (true);

-- Landing Pages Policies
drop policy if exists "Public can read published landing pages" on public.landing_pages;
create policy "Public can read published landing pages"
  on public.landing_pages for select
  using (is_published = true);

drop policy if exists "Authenticated admins manage landing pages" on public.landing_pages;
create policy "Authenticated admins manage landing pages"
  on public.landing_pages for all
  to authenticated
  using (true)
  with check (true);

-- Orders Policies (Public can INSERT orders; only Admin can read/update/delete)
drop policy if exists "Public can place orders" on public.orders;
create policy "Public can place orders"
  on public.orders for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated admins manage orders" on public.orders;
create policy "Authenticated admins manage orders"
  on public.orders for all
  to authenticated
  using (true)
  with check (true);

-- 6. Helper RPC to increment landing page views safely
create or replace function public.increment_landing_page_views(page_slug text)
returns void
language plpgsql
security definer
as $$
begin
  update public.landing_pages
  set views_count = views_count + 1
  where slug = page_slug and is_published = true;
end;
$$;

grant execute on function public.increment_landing_page_views(text) to anon, authenticated;

-- 7. Storage Bucket for Product & Landing Page Images
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "Public can view media" on storage.objects;
create policy "Public can view media"
  on storage.objects for select
  using (bucket_id = 'media');

drop policy if exists "Authenticated users can upload media" on storage.objects;
create policy "Authenticated users can upload media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'media');

drop policy if exists "Authenticated users can update media" on storage.objects;
create policy "Authenticated users can update media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'media');

drop policy if exists "Authenticated users can delete media" on storage.objects;
create policy "Authenticated users can delete media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'media');

-- 8. Seed Sample Products & 1 High-Converting Demo Landing Page
insert into public.products (name, slug, category, price, compare_price, stock, short_description, description, images, variants, is_featured, is_active)
values
(
  'Premium AMOLED Smart Watch Ultra',
  'premium-amoled-smart-watch-ultra',
  'Gadgets',
  2490,
  3600,
  45,
  'ব্লুটুথ কলিং, হার্ট-রেট মনিটর, ওয়াটার রেজিস্ট্যান্ট এবং ৭ দিনের ব্যাটারি ব্যাকআপ।',
  'আধুনিক স্টাইল এবং ফিটনেস ট্র্যাকিংয়ের সেরা কম্বিনেশন। এই AMOLED ডিসপ্লে স্মার্ট ওয়াচে থাকছে ব্লুটুথ কলিং, স্পোর্টস মোড, স্লিপ ট্র্যাকিং এবং স্মার্ট নোটিফিকেশন সাপোর্ট। সাথে থাকছে ৭ দিনের রিপ্লেসমেন্ট ওয়ারেন্টি।',
  array['https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80'],
  '["Black Strap", "Orange Strap", "Silver Metal"]'::jsonb,
  true,
  true
),
(
  'Pure Sundarban Natural Honey (500g)',
  'pure-sundarban-natural-honey-500g',
  'Organic Food',
  850,
  1100,
  80,
  'সুন্দরবনের শতভাগ খাঁটি প্রাকৃতিক মধু — কোনো চিনি বা কেমিক্যাল মেশানো নেই।',
  'সরাসরি সুন্দরবনের মৌয়ালদের কাছ থেকে সংগৃহীত ১০০% খাঁটি খলিশা ফুলের মধু। ল্যাব টেস্টেড ও সম্পূর্ণ হাইজেনিক গ্লাস জারে প্যাক করা। পরিবারের সবার রোগ প্রতিরোধ ক্ষমতা বাড়াতে প্রতিদিন এক চামচ খাঁটি মধু।',
  array['https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=900&q=80'],
  '["500g Jar", "1kg Family Jar"]'::jsonb,
  true,
  true
),
(
  'Classic Genuine Leather Wallet & Belt Combo',
  'classic-leather-wallet-belt-combo',
  'Fashion',
  1490,
  2100,
  35,
  '১০০% অরিজিনাল কাউ লেদার ওয়ালেট ও রিভার্সিবল বেল্ট গিফট বক্স কম্বো।',
  'প্রিয়জনকে উপহার দেওয়ার জন্য বা নিজের ব্যবহারের জন্য প্রিমিয়াম জেনুইন লেদার কম্বো। দীর্ঘদিন ব্যবহারেও রঙ নষ্ট হবে না। সাথে পাচ্ছেন প্রিমিয়াম গিফট বক্স।',
  array['https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=80'],
  '["Dark Brown", "Classic Black"]'::jsonb,
  true,
  true
),
(
  'ANC Wireless Pro Earbuds',
  'anc-wireless-pro-earbuds',
  'Gadgets',
  1650,
  2400,
  60,
  'অ্যাক্টিভ নয়েজ ক্যান্সেলেশন, ডিপ বেস এবং ৩২ ঘণ্টার টোটাল প্লেব্যাক টাইম।',
  'ক্রিস্টাল ক্লিয়ার কল এবং মিউজিকের জন্য প্রিমিয়াম ANC ইয়ারবাডস। টাইপ-সি ফাস্ট চার্জিং, টাচ কন্ট্রোল এবং ঘাম-প্রতিরোধী IPX5 ডিজাইন।',
  array['https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80'],
  '["Matte Black", "Pearl White"]'::jsonb,
  true,
  true
)
on conflict (slug) do nothing;

insert into public.landing_pages (
  title,
  slug,
  theme_color,
  hero_badge,
  hero_headline,
  hero_subheadline,
  hero_image,
  offer_price,
  regular_price,
  cta_text,
  countdown_hours,
  features,
  gallery_images,
  packages,
  reviews,
  faqs,
  delivery_inside_dhaka,
  delivery_outside_dhaka,
  is_published
)
values (
  'AMOLED Smart Watch Ultra Offer',
  'smart-watch-ultra',
  'emerald',
  '৩০% স্পেশাল ডিসকাউন্ট — সীমিত স্টক!',
  'প্রিমিয়াম AMOLED Smart Watch Ultra — স্টাইল, কলিং ও ফিটনেস একসাথে!',
  'এক টাকাও অগ্রিম ছাড়া সম্পূর্ণ ক্যাশ অন ডেলিভারিতে অর্ডার করুন। প্রোডাক্ট হাতে পেয়ে চেক করে টাকা পরিশোধ করবেন।',
  'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=1000&q=80',
  2490,
  3600,
  'এখনই অর্ডার করুন — ক্যাশ অন ডেলিভারি',
  18,
  '[
    {"title": "২.০৪ ইঞ্চি সুপার AMOLED ডিসপ্লে", "description": "রোদের আলোতেও একদম ঝকঝকে কালার এবং স্মুথ টাচ এক্সপেরিয়েন্স।"},
    {"title": "সরাসরি ব্লুটুথ কলিং সুবিধা", "description": "ফোন পকেটে রেখেই ঘড়ি থেকে কল রিসিভ করুন ও কথা বলুন পরিষ্কার সাউন্ডে।"},
    {"title": "৭ দিন পর্যন্ত ব্যাটারি ব্যাকআপ", "description": "একবার ফুল চার্জেই নিশ্চিন্তে ব্যবহার করুন পুরো সপ্তাহ।"},
    {"title": "ওয়াটার রেজিস্ট্যান্ট ও ফিটনেস ট্র্যাকার", "description": "হার্ট-রেট, স্টেপ কাউন্ট, স্লিপ মনিটর ও ১০০+ স্পোর্টস মোড।"}
  ]'::jsonb,
  array[
    'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80'
  ],
  '[
    {"label": "১ পিস স্মার্ট ওয়াচ + ২টি স্ট্র্যাপ", "qty": 1, "price": 2490, "badge": "সেরা ডিল", "free_delivery": false},
    {"label": "২ পিস কম্বো প্যাক (ফ্রি ডেলিভারি!)", "qty": 2, "price": 4690, "badge": "সর্বোচ্চ সেভিংস", "free_delivery": true}
  ]'::jsonb,
  '[
    {"name": "তানভীর আহমেদ", "location": "মিরপুর, ঢাকা", "rating": 5, "comment": "ছবিতে যেমন দেখেছি বাস্তবে আরও সুন্দর! ডিসপ্লে কোয়ালিটি অসাধারণ আর ১ দিনেই ডেলিভারি পেয়েছি।"},
    {"name": "সাকিবুল ইসলাম", "location": "চট্টগ্রাম", "rating": 5, "comment": "ব্লুটুথ কলিং সাউন্ড খুব ক্লিয়ার। এই দামের মধ্যে সেরা স্মার্ট ওয়াচ। ধন্যবাদ Barnish-Shop!"},
    {"name": "নুসরাত জাহান", "location": "সিলেট", "rating": 5, "comment": "আমার ভাইয়ের জন্য গিফট হিসেবে নিয়েছি, ও খুব পছন্দ করেছে। প্যাকেজিংও দারুণ ছিল।"}
  ]'::jsonb,
  '[
    {"question": "অর্ডার করতে কি কোনো অগ্রিম টাকা দিতে হবে?", "answer": "না! কোনো অগ্রিম টাকা লাগবে না। প্রোডাক্ট হাতে পেয়ে চেক করে তারপর ডেলিভারি ম্যানকে টাকা দেবেন।"},
    {"question": "কত দিনে ডেলিভারি পাবো?", "answer": "ঢাকার ভেতরে ২৪ ঘণ্টার মধ্যে এবং ঢাকার বাইরে ৪৮–৭২ ঘণ্টার মধ্যে হোম ডেলিভারি দেওয়া হয়।"},
    {"question": "কোনো ওয়ারেন্টি আছে কি?", "answer": "হ্যাঁ, কোনো টেকনিক্যাল সমস্যা থাকলে ৭ দিনের মধ্যে ফ্রি রিপ্লেসমেন্ট ওয়ারেন্টি পাবেন।"}
  ]'::jsonb,
  70,
  130,
  true
)
on conflict (slug) do nothing;
