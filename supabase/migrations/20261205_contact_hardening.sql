-- ============================================================================
-- Contact submissions: insert-only for visitors, with length checks.
-- Additive and idempotent. Existing rows are kept; the checks are added
-- NOT VALID so old rows are never rejected, only new writes are checked.
-- ============================================================================

-- Visitors may only INSERT. No reading, editing or deleting messages.
revoke select, update, delete on public.contact_submissions from anon, authenticated;
grant insert on public.contact_submissions to anon, authenticated;

-- Same limits as the form (name 120, email 254, project 160, message 4000).
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'contact_submissions_name_len') then
    alter table public.contact_submissions
      add constraint contact_submissions_name_len check (char_length(btrim(name)) between 1 and 120) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'contact_submissions_email_len') then
    alter table public.contact_submissions
      add constraint contact_submissions_email_len check (char_length(btrim(email)) between 3 and 254 and email like '%_@_%') not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'contact_submissions_project_len') then
    alter table public.contact_submissions
      add constraint contact_submissions_project_len check (project is null or char_length(project) <= 160) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'contact_submissions_message_len') then
    alter table public.contact_submissions
      add constraint contact_submissions_message_len check (char_length(btrim(message)) between 1 and 4000) not valid;
  end if;
end
$$;

-- The insert policy stays permissive on purpose (anyone may write to Reagan);
-- the column checks above bound what they can write.
drop policy if exists "contact_submissions_public_insert" on public.contact_submissions;
create policy "contact_submissions_public_insert" on public.contact_submissions
  for insert to anon, authenticated with check (true);

notify pgrst, 'reload schema';
