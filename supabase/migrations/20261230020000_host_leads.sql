-- Demandes d'hébergeurs envoyées depuis la page /hebergeurs. Lecture et écriture réservées au serveur (clé service).
create table if not exists public.host_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  business text not null,
  phone text not null,
  message text,
  handled boolean not null default false
);
alter table public.host_leads enable row level security;
