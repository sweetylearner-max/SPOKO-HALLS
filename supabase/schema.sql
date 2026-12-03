-- Run this in Supabase > SQL Editor
create table if not exists candles (
  id bigint generated always as identity primary key,
  artwork_id text not null,
  created_at timestamptz default now()
);
create table if not exists enquiries (
  id bigint generated always as identity primary key,
  artwork_id text not null,
  name text not null,
  email text not null,
  message text,
  created_at timestamptz default now()
);
create table if not exists applications (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null,
  portfolio_url text,
  medium text,
  statement text,
  created_at timestamptz default now()
);
create or replace view candle_counts as
  select artwork_id, count(*)::int as total from candles group by artwork_id;

alter table candles enable row level security;
alter table enquiries enable row level security;
alter table applications enable row level security;

create policy "anyone can light a candle" on candles for insert to anon with check (true);
create policy "anyone can send enquiry" on enquiries for insert to anon with check (true);
create policy "anyone can apply" on applications for insert to anon with check (true);
create policy "read candles" on candles for select to anon using (true);
grant select on candle_counts to anon;
