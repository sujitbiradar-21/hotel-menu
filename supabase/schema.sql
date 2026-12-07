-- Run in Supabase: SQL Editor -> New query
create table if not exists menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text default '',
  price numeric not null,
  category text not null,
  emoji text default '🍽️',
  image text default '',
  tags text[] default '{}',
  available boolean default true,
  created_at timestamptz default now()
);
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  location_type text not null,
  location_no text not null,
  items jsonb not null,
  notes text default '',
  subtotal numeric not null,
  gst numeric not null,
  total numeric not null,
  status text not null default 'Pending',
  created_at timestamptz default now()
);
alter table menu_items enable row level security;
alter table orders enable row level security;

-- Guests: read menu, place orders
create policy "guests read menu" on menu_items for select using (true);
create policy "guests place orders" on orders for insert to anon, authenticated with check (status = 'Pending');
-- Staff (signed-in users): full control
create policy "staff manage menu" on menu_items for all to authenticated using (true) with check (true);
create policy "staff read orders" on orders for select to authenticated using (true);
create policy "staff update orders" on orders for update to authenticated using (true) with check (true);

-- Live updates
alter publication supabase_realtime add table menu_items, orders;
