-- Emails each new enquiry through the enquiry-alert Edge Function, and checks every six hours for any that did not send.
-- Those checks also use the project regularly, which should stop the free plan pausing it.
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron with schema pg_catalog;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- Which enquiries have been emailed. Kept apart from web_enquiries so the public site cannot touch it.
create table private.enquiry_alerts (
  enquiry_id uuid primary key references public.web_enquiries (id) on delete cascade,
  claimed_at timestamptz not null default now(),
  attempts integer not null default 1,
  sent_at timestamptz
);
alter table private.enquiry_alerts enable row level security;
revoke all on private.enquiry_alerts from public, anon, authenticated;

-- A random key made here, so only this database can call the function. Nobody needs to see or copy it.
select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'enquiry_alert_key', 'Lets the database call the enquiry-alert function');

create function public.check_alert_key(given_key text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from vault.decrypted_secrets where name = 'enquiry_alert_key' and decrypted_secret = given_key);
$$;

-- Hands out up to ten waiting enquiries and marks them as being sent, so two runs never take the same one.
-- At most 50 a day, so a flood of junk cannot use up the email allowance. The rest wait and stay in the table.
create function public.claim_enquiry_alerts() returns setof public.web_enquiries
language sql volatile security definer set search_path = ''
as $$
  with waiting as (
    select e.id
    from public.web_enquiries e
    left join private.enquiry_alerts a on a.enquiry_id = e.id
    where a.enquiry_id is null
      or (a.sent_at is null and a.attempts < 20 and a.claimed_at < now() - interval '10 minutes')
    order by coalesce(a.attempts, 0), e.created_at
    limit least(10, greatest(0, 50 - (select count(*) from private.enquiry_alerts where sent_at > now() - interval '1 day')))
  ), claimed as (
    insert into private.enquiry_alerts as a (enquiry_id)
    select id from waiting
    on conflict (enquiry_id) do update
      set claimed_at = now(), attempts = a.attempts + 1
      where a.sent_at is null and a.claimed_at < now() - interval '10 minutes'
    returning a.enquiry_id
  )
  select e.* from public.web_enquiries e join claimed c on c.enquiry_id = e.id;
$$;

create function public.mark_enquiry_alert_sent(enquiry uuid) returns void
language sql volatile security definer set search_path = ''
as $$
  update private.enquiry_alerts set sent_at = now() where enquiry_id = enquiry;
$$;

-- New functions are open to everyone by default here, so close these to all but the Edge Function.
revoke execute on function public.check_alert_key(text), public.claim_enquiry_alerts(), public.mark_enquiry_alert_sent(uuid) from public, anon, authenticated;
grant execute on function public.check_alert_key(text), public.claim_enquiry_alerts(), public.mark_enquiry_alert_sent(uuid) to service_role;

create function private.request_alerts() returns bigint
language sql volatile security definer set search_path = ''
as $$
  select net.http_post(
    url := 'https://foulkresnkgrmsbftjyo.supabase.co/functions/v1/enquiry-alert',
    body := '{}'::jsonb,
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-alert-key', (select decrypted_secret from vault.decrypted_secrets where name = 'enquiry_alert_key')
    ),
    timeout_milliseconds := 20000
  );
$$;

create function private.alert_after_enquiry() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.request_alerts();
  return null;
exception when others then
  -- Saving the enquiry matters more than the alert, and the six-hourly check will catch it.
  raise warning 'Enquiry alert could not be requested: %', sqlerrm;
  return null;
end;
$$;

revoke execute on function private.request_alerts(), private.alert_after_enquiry() from public, anon, authenticated;

create trigger alert_after_enquiry
after insert on public.web_enquiries
for each statement execute function private.alert_after_enquiry();

select cron.schedule('enquiry-alert-check', '17 */6 * * *', 'select private.request_alerts()');
