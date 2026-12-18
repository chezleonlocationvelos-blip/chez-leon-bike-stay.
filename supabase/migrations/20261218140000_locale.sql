-- Langue du client (fr par défaut) : e-mails et pages dans sa langue.
alter table public.reservations add column if not exists locale text not null default 'fr' check (locale in ('fr', 'en'));
alter table public.gift_cards add column if not exists locale text not null default 'fr' check (locale in ('fr', 'en'));
