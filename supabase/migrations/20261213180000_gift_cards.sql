-- Cartes cadeaux Chez Léon : un montant à offrir (code utilisable 1 an, le reste est gardé),
-- ou une balade déjà réservée offerte à quelqu'un (carte à imprimer liée à la réservation).
create table if not exists public.gift_cards (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,                 -- ex. SNOOK-7KQ2-M9XA, à saisir à la réservation
  public_token text not null unique,         -- lien de la carte à imprimer
  amount_cents int not null check (amount_cents between 1000 and 100000),
  balance_cents int not null check (balance_cents >= 0),
  price_cents int not null check (price_cents >= 0), -- payé par l'acheteur (après code promo)
  promo_code text references public.promo_codes(code),
  recipient_name text not null,
  buyer_first_name text not null,
  buyer_last_name text not null,
  buyer_email text not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'cancelled')),
  stripe_session_id text,
  stripe_payment_intent_id text,
  paid_at timestamptz,
  expires_at timestamptz,
  email_sent_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.gift_cards enable row level security; -- serveur uniquement

alter table public.reservations
  add column if not exists gift_recipient text,             -- balade offerte : prénom de la personne
  add column if not exists gift_card_id uuid references public.gift_cards(id),
  add column if not exists gift_card_cents int not null default 0,
  add column if not exists gift_card_consumed_at timestamptz;

-- Débite la carte cadeau d'une réservation payée. Rejouable : ne débite qu'une fois.
create or replace function public.consume_gift_card(p_reservation uuid) returns text
language plpgsql security definer set search_path = public as $$
declare r reservations%rowtype; n int;
begin
  select * into r from reservations where id = p_reservation for update;
  if not found or r.gift_card_id is null or r.gift_card_cents <= 0 then return 'none'; end if;
  if r.gift_card_consumed_at is not null then return 'duplicate'; end if;
  update gift_cards set balance_cents = balance_cents - r.gift_card_cents
   where id = r.gift_card_id and status = 'paid' and balance_cents >= r.gift_card_cents;
  get diagnostics n = row_count;
  if n = 0 then
    insert into audit_logs (action, entity, entity_id, details)
    values ('gift_card.insufficient', 'reservation', r.id, jsonb_build_object('gift_card_id', r.gift_card_id, 'cents', r.gift_card_cents));
    return 'insufficient';
  end if;
  update reservations set gift_card_consumed_at = now() where id = r.id;
  return 'consumed';
end $$;

-- Réservation entièrement réglée par carte cadeau : confirmée sans passer par Stripe.
create or replace function public.confirm_without_payment(p_reservation uuid) returns text
language plpgsql security definer set search_path = public as $$
declare r reservations%rowtype; c text;
begin
  select * into r from reservations where id = p_reservation for update;
  if not found or r.total_cents <> 0 or r.status <> 'pending_payment' then return 'ignored'; end if;
  c := consume_gift_card(r.id);
  if c = 'insufficient' then raise exception 'GIFT_INSUFFICIENT'; end if;
  update reservations set payment_status = 'succeeded', status = 'confirmed', cancel_reason = null where id = r.id;
  delete from availability_holds where reservation_id = r.id;
  return 'applied';
end $$;

revoke all on function public.consume_gift_card(uuid) from public, anon, authenticated;
revoke all on function public.confirm_without_payment(uuid) from public, anon, authenticated;
