-- Add Pathao Courier fields to private admin_integrations table (Pathao set as Primary)
alter table public.admin_integrations
  add column if not exists primary_courier text not null default 'pathao',
  add column if not exists pathao_client_id text not null default '',
  add column if not exists pathao_client_secret text not null default '',
  add column if not exists pathao_username text not null default '',
  add column if not exists pathao_password text not null default '',
  add column if not exists pathao_store_id text not null default '',
  add column if not exists pathao_base_url text not null default 'https://api-hermes.pathao.com';

update public.admin_integrations
set primary_courier = 'pathao', updated_at = now()
where id = 1;

select primary_courier, pathao_base_url from public.admin_integrations where id = 1;
