create table public.signal_floor_rooms (
  code text primary key,
  state jsonb not null,
  revision bigint not null default 0,
  expires_at timestamptz not null default (now() + interval '24 hours')
);
alter table public.signal_floor_rooms enable row level security;
revoke all on public.signal_floor_rooms from public, anon, authenticated;
grant select, insert, update, delete on public.signal_floor_rooms to service_role;
create index signal_floor_rooms_expiry on public.signal_floor_rooms (expires_at);

create function public.limit_signal_floor_rooms() returns trigger
language plpgsql set search_path = '' as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(74210891);
  if (select count(*) from public.signal_floor_rooms) >= 512 then
    raise exception 'All room slots are busy.';
  end if;
  return new;
end
$$;
revoke all on function public.limit_signal_floor_rooms() from public, anon, authenticated;
create trigger signal_floor_capacity before insert on public.signal_floor_rooms
  for each row execute function public.limit_signal_floor_rooms();

create extension if not exists pg_cron;
select cron.schedule('expire-signal-floor-rooms', '12 * * * *',
  'delete from public.signal_floor_rooms where expires_at <= now()');
