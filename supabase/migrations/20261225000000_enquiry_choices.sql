-- Lets web_enquiries accept the choices on the new form, and makes budget and timeline optional.
-- The old choices stay allowed so enquiries that are already saved remain valid.
-- Run this before publishing the new site: until then the table refuses the new choices.
begin;

do $$
declare
  old_check record;
begin
  for old_check in
    select c.conname
    from pg_constraint c
    join pg_attribute a on a.attrelid = c.conrelid and c.conkey = array[a.attnum]
    where c.conrelid = 'public.web_enquiries'::regclass
      and c.contype = 'c'
      and a.attname in ('project_type', 'budget', 'timeline')
  loop
    execute format('alter table public.web_enquiries drop constraint %I', old_check.conname);
  end loop;
end $$;

alter table public.web_enquiries
  alter column budget drop not null,
  alter column timeline drop not null,
  add constraint web_enquiries_project_type_check check (
    project_type in ('landing_page', 'business_site', 'online_store', 'custom_store', 'interactive_site', 'redesign', 'other', 'new_site')
  ),
  add constraint web_enquiries_budget_check check (
    budget in ('under_300', '300_600', '600_1000', 'over_1000', 'unsure', 'under_2k', '2k_5k', '5k_10k', '10k_plus')
  ),
  add constraint web_enquiries_timeline_check check (
    timeline in ('asap', '1_3_months', '3_6_months', 'flexible')
  );

commit;
