-- Boutique : le client choisit de payer tout de suite la totalité ou un acompte de 30 % (le reste à la boutique au retrait).
alter table reservations add column if not exists payment_plan text not null default 'full' check (payment_plan in ('full', 'advance'));
alter table reservations add column if not exists advance_cents integer check (advance_cents is null or advance_cents > 0);
alter table reservations add column if not exists balance_paid_at timestamptz;

-- Le paiement de location est accepté s'il correspond au total (paiement complet) ou à l'acompte prévu (boutique).
create or replace function public.apply_stripe_payment_event(p_event_id text, p_kind text, p_reservation uuid, p_pi text, p_amount integer, p_customer text)
 returns text language plpgsql security definer set search_path to 'public'
as $function$
declare r reservations%rowtype; v_plan text;
begin
  insert into stripe_webhook_events (id, kind) values (p_event_id, p_kind) on conflict (id) do nothing;
  if not found then return 'duplicate'; end if;

  select * into r from reservations where id = p_reservation for update;
  if not found then return 'ignored'; end if;

  if p_kind = 'rental' then
    if exists (select 1 from payments where stripe_payment_intent_id = p_pi) then return 'duplicate'; end if;

    v_plan := case when p_amount = r.total_cents then 'full'
                   when r.advance_cents is not null and r.advance_cents < r.total_cents and p_amount = r.advance_cents then 'advance'
                   else null end;

    -- Montant inattendu, ou réservation déjà payée (double paiement) : on rembourse.
    if v_plan is null or r.payment_status = 'succeeded' then
      insert into payments (reservation_id, kind, stripe_payment_intent_id, amount_cents, status)
      values (r.id, 'rental', p_pi, p_amount, 'refund_needed');
      return 'refund_needed';
    end if;

    -- Paiement arrivé après l'expiration du blocage : on ne réactive que si les vélos sont toujours libres.
    if r.status = 'cancelled' then
      if r.cancel_reason is distinct from 'hold_expired' then
        insert into payments (reservation_id, kind, stripe_payment_intent_id, amount_cents, status)
        values (r.id, 'rental', p_pi, p_amount, 'refund_needed');
        return 'refund_needed';
      end if;
      begin
        update reservation_bike_assignments set active = true where reservation_id = r.id;
      exception when exclusion_violation then
        insert into payments (reservation_id, kind, stripe_payment_intent_id, amount_cents, status)
        values (r.id, 'rental', p_pi, p_amount, 'refund_needed');
        return 'refund_needed';
      end;
    end if;

    update reservations
       set payment_status = 'succeeded',
           payment_plan = v_plan,
           status = case when deposit_status = 'authorized' then 'ready'::reservation_status else 'confirmed'::reservation_status end,
           cancel_reason = null,
           stripe_customer_id = coalesce(p_customer, stripe_customer_id)
     where id = r.id;
    delete from availability_holds where reservation_id = r.id;
    insert into payments (reservation_id, kind, stripe_payment_intent_id, amount_cents, status)
    values (r.id, 'rental', p_pi, p_amount, 'succeeded');
    return 'applied';

  elsif p_kind = 'deposit' then
    if exists (select 1 from payments where stripe_payment_intent_id = p_pi and status = 'authorized') then return 'duplicate'; end if;

    if p_amount <> r.deposit_amount_cents
       or r.payment_status <> 'succeeded'
       or r.status in ('cancelled', 'completed')
       or r.deposit_status = 'authorized' then
      insert into payments (reservation_id, kind, stripe_payment_intent_id, amount_cents, status)
      values (r.id, 'deposit', p_pi, p_amount, 'cancel_deposit') on conflict (stripe_payment_intent_id) do nothing;
      return 'cancel_deposit';
    end if;

    insert into payments (reservation_id, kind, stripe_payment_intent_id, amount_cents, status)
    values (r.id, 'deposit', p_pi, p_amount, 'authorized')
    on conflict (stripe_payment_intent_id) do update set status = 'authorized', updated_at = now();
    update reservations
       set deposit_status = 'authorized',
           status = case when status = 'confirmed' then 'ready'::reservation_status else status end
     where id = r.id;
    return 'applied';
  end if;
  return 'ignored';
end $function$;
