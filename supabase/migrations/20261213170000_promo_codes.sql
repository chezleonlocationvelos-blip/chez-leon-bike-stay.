-- Codes promo (ex. NOEL20) : un pourcentage de remise sur la location (jamais sur la caution).
create table if not exists public.promo_codes (
  code text primary key check (code = upper(code)),
  percent_off int not null check (percent_off between 1 and 100),
  valid_from timestamptz,
  valid_until timestamptz,            -- la réservation doit être faite avant cette date
  accommodation_id uuid references public.accommodations(id), -- null = partout
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.promo_codes enable row level security; -- lu uniquement côté serveur (clé service)

alter table public.reservations add column if not exists promo_code text references public.promo_codes(code);

-- Cadeau de Snookie : 20 % pour toute réservation faite avant le 25 décembre 2026 (minuit, heure de Paris), à la boutique.
insert into public.promo_codes (code, percent_off, valid_until, accommodation_id)
select 'NOEL20', 20, timestamptz '2026-12-25 00:00 Europe/Paris', id from public.accommodations where slug = 'boutique-savonnieres'
on conflict (code) do nothing;
