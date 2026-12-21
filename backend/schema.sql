-- Таблица записей
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  telegram_id bigint,
  name text not null,
  phone text not null,
  username text,
  comment text,
  service text,
  service_title text,
  shape text,
  length text,
  design text,
  date date not null,
  time text not null,
  price integer not null default 0,
  photos text[] default '{}',
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'cancelled'))
);

-- Защита от двойной записи на один слот
create unique index if not exists bookings_slot_unique
  on public.bookings (date, time)
  where status <> 'cancelled';

create index if not exists bookings_date_idx on public.bookings (date);
create index if not exists bookings_status_idx on public.bookings (status);

-- Права (сервисный ключ всё равно обходит RLS, но оставим явно)
alter table public.bookings enable row level security;
-- Политики не создаём: доступ только через service_role на сервере.
-- Гранты для серверного ключа
grant usage on schema public to service_role;
grant select, insert, update, delete on public.bookings to service_role;
