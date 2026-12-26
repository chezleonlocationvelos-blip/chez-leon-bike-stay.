-- Mode « hébergeur présent » : l'hébergeur remet et reprend les vélos en main propre, sans code d'accès ni boîte à clés.
alter table public.accommodations drop constraint if exists accommodations_mode_check;
alter table public.accommodations
  add constraint accommodations_mode_check check (mode in ('self_service', 'counter', 'host_present'));
comment on column public.accommodations.mode is
  'self_service = libre-service (ancien mode) ; counter = boutique Chez Léon ; host_present = l''hébergeur remet et reprend les vélos';

-- Moment où l'hébergeur déclare avoir remis les vélos au client.
alter table public.reservations add column if not exists handed_over_at timestamptz;

-- Les hébergements partenaires existants passent en « hébergeur présent ».
update public.accommodations set mode = 'host_present' where mode = 'self_service';
update public.accommodations
  set access_instructions = 'Votre hébergeur vous remet les vélos en main propre, avec casque et antivol. Vous les lui rendez à la fin de la location.'
  where slug = 'yourte-castanea';
