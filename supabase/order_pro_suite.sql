-- ============================================================
-- Barnish-Shop Pro Order Suite Migration
-- 1) Duplicate Phone/IP Blocking
-- 2) Incomplete Order Capture
-- 3) Steadfast Courier Dispatch + Consignment Tracking
-- ============================================================

-- 1. Add duplicate-order settings to site_settings
alter table public.site_settings
  add column if not exists block_duplicate_orders boolean not null default true,
  add column if not exists duplicate_block_hours integer not null default 24;

-- 2. Add customer_ip & courier tracking columns to orders
alter table public.orders
  add column if not exists customer_ip text,
  add column if not exists courier_name text,
  add column if not exists courier_consignment_id text,
  add column if not exists courier_tracking_code text,
  add column if not exists courier_status text;

create index if not exists idx_orders_phone_created on public.orders (customer_phone, created_at desc);
create index if not exists idx_orders_ip_created on public.orders (customer_ip, created_at desc);

-- 3. Private Admin Integrations table (ONLY authenticated admin can read/write)
create table if not exists public.admin_integrations (
  id integer primary key default 1 check (id = 1),
  steadfast_api_key text not null default '',
  steadfast_secret_key text not null default '',
  steadfast_base_url text not null default 'https://portal.packzy.com/api/v1',
  updated_at timestamptz not null default now()
);

insert into public.admin_integrations (id) values (1)
on conflict (id) do nothing;

alter table public.admin_integrations enable row level security;

drop policy if exists "Only authenticated admins access integrations" on public.admin_integrations;
create policy "Only authenticated admins access integrations"
  on public.admin_integrations for all
  to authenticated
  using (true)
  with check (true);

-- 4. Incomplete Orders (Abandoned Checkout Leads) Table
create table if not exists public.incomplete_orders (
  id uuid primary key default gen_random_uuid(),
  session_key text not null unique,
  source text not null default 'store',
  landing_page_slug text,
  customer_name text not null default '',
  customer_phone text not null default '',
  customer_address text not null default '',
  customer_ip text,
  delivery_area text not null default 'inside_dhaka',
  subtotal integer not null default 0,
  total integer not null default 0,
  items jsonb not null default '[]'::jsonb,
  note text,
  status text not null default 'incomplete',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_incomplete_orders_updated on public.incomplete_orders (updated_at desc);
create index if not exists idx_incomplete_orders_status on public.incomplete_orders (status);

alter table public.incomplete_orders enable row level security;

drop policy if exists "Only authenticated admins manage incomplete orders" on public.incomplete_orders;
create policy "Only authenticated admins manage incomplete orders"
  on public.incomplete_orders for all
  to authenticated
  using (true)
  with check (true);

-- 5. SECURITY DEFINER RPC: Upsert Incomplete Order Lead (safe for public without exposing table)
create or replace function public.upsert_incomplete_order(
  p_session_key text,
  p_source text,
  p_landing_page_slug text,
  p_customer_name text,
  p_customer_phone text,
  p_customer_address text,
  p_customer_ip text,
  p_delivery_area text,
  p_subtotal integer,
  p_total integer,
  p_items jsonb,
  p_note text
)
returns void
language plpgsql
security definer
as $$
begin
  if coalesce(trim(p_session_key), '') = '' then
    return;
  end if;
  if length(regexp_replace(coalesce(p_customer_phone, ''), '[^0-9]', '', 'g')) < 10 then
    return;
  end if;

  insert into public.incomplete_orders (
    session_key, source, landing_page_slug,
    customer_name, customer_phone, customer_address, customer_ip,
    delivery_area, subtotal, total, items, note, status, updated_at
  )
  values (
    trim(p_session_key),
    coalesce(nullif(trim(p_source), ''), 'store'),
    nullif(trim(coalesce(p_landing_page_slug, '')), ''),
    coalesce(trim(p_customer_name), ''),
    trim(p_customer_phone),
    coalesce(trim(p_customer_address), ''),
    nullif(trim(coalesce(p_customer_ip, '')), ''),
    coalesce(nullif(trim(p_delivery_area), ''), 'inside_dhaka'),
    coalesce(p_subtotal, 0),
    coalesce(p_total, 0),
    coalesce(p_items, '[]'::jsonb),
    nullif(trim(coalesce(p_note, '')), ''),
    'incomplete',
    now()
  )
  on conflict (session_key) do update set
    customer_name = excluded.customer_name,
    customer_phone = excluded.customer_phone,
    customer_address = excluded.customer_address,
    customer_ip = coalesce(excluded.customer_ip, public.incomplete_orders.customer_ip),
    delivery_area = excluded.delivery_area,
    subtotal = excluded.subtotal,
    total = excluded.total,
    items = excluded.items,
    note = excluded.note,
    updated_at = now()
  where public.incomplete_orders.status <> 'converted';
end;
$$;

grant execute on function public.upsert_incomplete_order(text, text, text, text, text, text, text, text, integer, integer, jsonb, text) to anon, authenticated;

-- 6. SECURITY DEFINER RPC: Create Protected Order (Blocks duplicate Phone or IP!)
create or replace function public.create_protected_order(
  p_order_number text,
  p_source text,
  p_landing_page_slug text,
  p_customer_name text,
  p_customer_phone text,
  p_customer_address text,
  p_customer_ip text,
  p_delivery_area text,
  p_delivery_charge integer,
  p_subtotal integer,
  p_total integer,
  p_items jsonb,
  p_note text,
  p_session_key text default null
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_block boolean := true;
  v_hours integer := 24;
  v_clean_phone text;
  v_clean_ip text;
  v_dup_phone_order text;
  v_dup_ip_order text;
begin
  select coalesce(block_duplicate_orders, true), coalesce(duplicate_block_hours, 24)
  into v_block, v_hours
  from public.site_settings
  where id = 1;

  v_clean_phone := right(regexp_replace(coalesce(p_customer_phone, ''), '[^0-9]', '', 'g'), 11);
  v_clean_ip := nullif(trim(coalesce(p_customer_ip, '')), '');

  if v_block and v_hours > 0 then
    -- Check duplicate phone number within block window (ignore cancelled orders)
    select order_number into v_dup_phone_order
    from public.orders
    where status <> 'cancelled'
      and right(regexp_replace(customer_phone, '[^0-9]', '', 'g'), 11) = v_clean_phone
      and created_at > now() - make_interval(hours => v_hours)
    order by created_at desc
    limit 1;

    if v_dup_phone_order is not null then
      return jsonb_build_object(
        'ok', false,
        'blocked', true,
        'reason', 'phone',
        'existing_order', v_dup_phone_order,
        'message', format('এই মোবাইল নাম্বার থেকে ইতিমধ্যে একটি অর্ডার (%s) করা হয়েছে! ডাবল অর্ডার প্রতিরোধে %s ঘণ্টার মধ্যে পুনরায় অর্ডার করা যাবে না। প্রয়োজনে আমাদের হেল্পলাইনে কল করুন।', v_dup_phone_order, v_hours)
      );
    end if;

    -- Check duplicate IP address within block window (ignore cancelled orders & localhost)
    if v_clean_ip is not null and v_clean_ip not in ('127.0.0.1', '::1', 'unknown') then
      select order_number into v_dup_ip_order
      from public.orders
      where status <> 'cancelled'
        and customer_ip = v_clean_ip
        and created_at > now() - make_interval(hours => v_hours)
      order by created_at desc
      limit 1;

      if v_dup_ip_order is not null then
        return jsonb_build_object(
          'ok', false,
          'blocked', true,
          'reason', 'ip',
          'existing_order', v_dup_ip_order,
          'message', format('আপনার ডিভাইস/নেটওয়ার্ক (IP) থেকে ইতিমধ্যে একটি অর্ডার (%s) করা হয়েছে! প্রয়োজনে নতুন অর্ডারের জন্য আমাদের হেল্পলাইনে কল করুন।', v_dup_ip_order)
        );
      end if;
    end if;
  end if;

  insert into public.orders (
    order_number, source, landing_page_slug,
    customer_name, customer_phone, customer_address, customer_ip,
    delivery_area, delivery_charge, subtotal, total,
    payment_method, payment_sender, payment_trx_id,
    items, note, status
  )
  values (
    p_order_number,
    coalesce(nullif(trim(p_source), ''), 'store'),
    nullif(trim(coalesce(p_landing_page_slug, '')), ''),
    trim(p_customer_name),
    trim(p_customer_phone),
    trim(p_customer_address),
    v_clean_ip,
    coalesce(nullif(trim(p_delivery_area), ''), 'inside_dhaka'),
    coalesce(p_delivery_charge, 0),
    coalesce(p_subtotal, 0),
    coalesce(p_total, 0),
    'cod',
    null,
    null,
    coalesce(p_items, '[]'::jsonb),
    nullif(trim(coalesce(p_note, '')), ''),
    'pending'
  );

  -- Mark matching incomplete order as converted
  if nullif(trim(coalesce(p_session_key, '')), '') is not null then
    update public.incomplete_orders
    set status = 'converted', updated_at = now()
    where session_key = trim(p_session_key);
  end if;

  update public.incomplete_orders
  set status = 'converted', updated_at = now()
  where status = 'incomplete'
    and right(regexp_replace(customer_phone, '[^0-9]', '', 'g'), 11) = v_clean_phone;

  return jsonb_build_object(
    'ok', true,
    'order_number', p_order_number
  );
end;
$$;

grant execute on function public.create_protected_order(text, text, text, text, text, text, text, text, integer, integer, integer, jsonb, text, text) to anon, authenticated;

select 'order_pro_suite_ready' as status;
