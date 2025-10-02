-- TicketBol schema (FULL)
create extension if not exists pgcrypto;
create extension if not exists "uuid-ossp";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  role text not null default 'customer',
  created_at timestamptz default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  subtitle text,
  description text,
  venue text,
  city text,
  start_at timestamptz not null,
  end_at timestamptz,
  banner_url text,
  status text not null default 'published',
  created_by uuid references public.profiles(id),
  created_at timestamptz default now()
);

create table if not exists public.sectors (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events(id) on delete cascade,
  name text not null,
  capacity int not null,
  price numeric(12,2) not null,
  map_label text,
  created_at timestamptz default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id),
  event_id uuid references public.events(id) on delete cascade,
  total numeric(12,2) not null,
  status text not null default 'pending',
  payment_method text default 'qr_manual',
  created_at timestamptz default now()
);

create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete cascade,
  event_id uuid references public.events(id) on delete cascade,
  sector_id uuid references public.sectors(id),
  holder_name text,
  qr_code text unique,
  status text not null default 'issued',
  issued_at timestamptz default now(),
  redeemed_at timestamptz
);

create table if not exists public.scans (
  id bigserial primary key,
  ticket_id uuid references public.tickets(id) on delete cascade,
  scanner_id uuid references public.profiles(id),
  result text not null,
  meta jsonb,
  created_at timestamptz default now()
);

create table if not exists public.assets (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events(id) on delete cascade,
  kind text not null default 'banner',
  url text not null,
  created_by uuid references public.profiles(id),
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.sectors enable row level security;
alter table public.orders enable row level security;
alter table public.tickets enable row level security;
alter table public.scans enable row level security;
alter table public.assets enable row level security;

create or replace view public.admins as
select id from public.profiles where role = 'admin';

create policy "own profile read" on public.profiles for select using (auth.uid() = id);
create policy "own profile update" on public.profiles for update using (auth.uid() = id);

create policy "events read published" on public.events for select using (status = 'published');
create policy "events admin all" on public.events for all using (auth.uid() in (select id from public.admins));

create policy "sectors read by anyone" on public.sectors for select using (true);
create policy "sectors admin all" on public.sectors for all using (auth.uid() in (select id from public.admins));

create policy "orders read own" on public.orders for select using (user_id = auth.uid());
create policy "orders insert own" on public.orders for insert with check (user_id = auth.uid());
create policy "orders admin all" on public.orders for all using (auth.uid() in (select id from public.admins));

create policy "tickets read own by order" on public.tickets for select
using (order_id in (select id from public.orders where user_id = auth.uid()));
create policy "tickets admin all" on public.tickets for all
using (auth.uid() in (select id from public.admins));

create policy "scans admin all" on public.scans for all using (auth.uid() in (select id from public.admins));

create policy "assets read all" on public.assets for select using (true);
create policy "assets admin all" on public.assets for all using (auth.uid() in (select id from public.admins));

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, new.raw_user_meta_data->>'full_name',
          coalesce(new.raw_user_meta_data->>'role','customer'));
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
