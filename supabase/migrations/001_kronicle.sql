-- Kronicle schema. Shares a Supabase project with another app: everything is prefixed kronicle_.

create table public.kronicle_admins (
  email text primary key check (email = lower(email))
);

create table public.kronicle_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 80),
  nickname text,
  year int not null check (year between 1 and 5),
  branch text not null check (char_length(branch) between 2 and 60),
  domains text[] not null check (
    cardinality(domains) between 1 and 2
    and domains <@ array['tech','graphics','outreach']::text[]
    and (cardinality(domains) = 1 or domains[1] <> domains[2])
  ),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

-- Visible only to the owner and admins.
create table public.kronicle_private (
  id uuid primary key references public.kronicle_profiles(id) on delete cascade,
  email text not null,
  roll_number text not null check (char_length(roll_number) between 4 and 20),
  phone text not null check (phone ~ '^\+?[0-9 ]{10,15}$')
);

create table public.kronicle_point_values (
  category text not null check (category in ('novice','open','adjudication')),
  result text not null check (result in ('break','octo','quarter','semi','final','win')),
  points int not null check (points >= 0),
  primary key (category, result)
);
insert into public.kronicle_point_values values
  ('novice','break',5),('novice','octo',8),('novice','quarter',12),('novice','semi',18),('novice','final',25),('novice','win',40),
  ('open','break',8),('open','octo',12),('open','quarter',18),('open','semi',25),('open','final',35),('open','win',55),
  ('adjudication','break',15);

create table public.kronicle_xp_claims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.kronicle_profiles(id) on delete cascade,
  tournament text not null check (char_length(tournament) between 2 and 120),
  event_date date not null,
  role text not null check (role in ('speaker','adjudicator')),
  category text not null check (category in ('novice','open','adjudication')),
  result text not null check (result in ('break','octo','quarter','semi','final','win')),
  teammates text check (char_length(teammates) <= 200),
  proof_path text,
  proof_link text check (proof_link is null or proof_link ~* '^https?://'),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  points int not null default 0,
  review_note text,
  reviewed_by uuid,
  created_at timestamptz not null default now(),
  check (proof_path is not null or proof_link is not null),
  check ((role = 'adjudicator') = (category = 'adjudication')),
  check (role = 'speaker' or result = 'break')
);
create index on public.kronicle_xp_claims (user_id);
create index on public.kronicle_xp_claims (status);

create table public.kronicle_mocks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  motion text not null,
  held_on date not null,
  adjudicator_id uuid not null references public.kronicle_profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.kronicle_mock_scores (
  id uuid primary key default gen_random_uuid(),
  mock_id uuid not null references public.kronicle_mocks(id) on delete cascade,
  debater_id uuid not null references public.kronicle_profiles(id) on delete cascade,
  position text not null check (position in ('PM','LO','DPM','DLO','MOG','MOO','GW','OW')),
  score int not null check (score between 50 and 100),
  status text not null default 'pending' check (status in ('pending','approved')),
  unique (mock_id, debater_id),
  unique (mock_id, position)
);

create table public.kronicle_announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null, body text not null,
  created_at timestamptz not null default now()
);
create table public.kronicle_resources (
  id uuid primary key default gen_random_uuid(),
  title text not null, category text not null default 'General', description text,
  url text check (url is null or url ~* '^https?://'),
  file_path text,
  created_at timestamptz not null default now(),
  check (url is not null or file_path is not null)
);
create table public.kronicle_workshops (
  id uuid primary key default gen_random_uuid(),
  title text not null, description text,
  youtube_id text not null check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  created_at timestamptz not null default now()
);
create table public.kronicle_events (
  id uuid primary key default gen_random_uuid(),
  title text not null, starts_at timestamptz not null, location text, description text,
  link text check (link is null or link ~* '^https?://'),
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.kronicle_motions (
  id uuid primary key default gen_random_uuid(),
  motion text not null, infoslide text, topic text not null default 'General', source text,
  created_at timestamptz not null default now()
);

-- Identity helpers. Only a Google-verified email counts.
create function public.kronicle_email() returns text
language sql stable security definer set search_path = '' as $$
  select lower(identity_data->>'email') from auth.identities
  where user_id = auth.uid() and provider = 'google' limit 1
$$;
create function public.kronicle_is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.kronicle_admins where email = public.kronicle_email())
$$;
create function public.kronicle_is_allowed() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.kronicle_email() like '%@kiit.ac.in', false) or public.kronicle_is_admin()
$$;
create function public.kronicle_is_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select public.kronicle_is_admin() or (public.kronicle_is_allowed() and exists (
    select 1 from public.kronicle_profiles where id = auth.uid() and status = 'approved'))
$$;

create function public.kronicle_me() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'email', public.kronicle_email(),
    'allowed', public.kronicle_is_allowed(),
    'is_admin', public.kronicle_is_admin(),
    'status', (select status from public.kronicle_profiles where id = auth.uid()))
$$;

create function public.kronicle_register(
  p_full_name text, p_roll text, p_year int, p_branch text, p_phone text, p_domains text[]
) returns void language plpgsql security definer set search_path = '' as $$
declare v_status text;
begin
  if auth.uid() is null or not public.kronicle_is_allowed() then
    raise exception 'Only @kiit.ac.in accounts can join';
  end if;
  v_status := case when public.kronicle_is_admin() then 'approved' else 'pending' end;
  insert into public.kronicle_profiles (id, full_name, year, branch, domains, status)
  values (auth.uid(), trim(p_full_name), p_year, trim(p_branch), p_domains, v_status)
  on conflict (id) do update set
    full_name = excluded.full_name, year = excluded.year, branch = excluded.branch,
    domains = excluded.domains,
    status = case when public.kronicle_profiles.status = 'approved' then 'approved' else v_status end;
  insert into public.kronicle_private (id, email, roll_number, phone)
  values (auth.uid(), public.kronicle_email(), trim(p_roll), trim(p_phone))
  on conflict (id) do update set roll_number = excluded.roll_number, phone = excluded.phone;
end $$;

-- Points and review state are decided by the database, never by the client.
create function public.kronicle_claim_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.status := 'pending'; new.points := 0; new.reviewed_by := null; new.review_note := null;
    if new.proof_path is not null and new.proof_path not like auth.uid()::text || '/%' then
      raise exception 'Invalid proof path';
    end if;
  else
    new.reviewed_by := auth.uid();
    if new.status = 'approved' then
      if old.status <> 'approved' then
        select points into new.points from public.kronicle_point_values
          where category = new.category and result = new.result;
      else
        new.points := old.points;
      end if;
    else
      new.points := 0;
    end if;
  end if;
  return new;
end $$;
create trigger kronicle_claim_guard before insert or update on public.kronicle_xp_claims
  for each row execute function public.kronicle_claim_guard();

create function public.kronicle_leaderboard()
returns table (id uuid, full_name text, nickname text, domains text[], year int,
               total bigint, breaks bigint, wins bigint, adj_breaks bigint)
language sql stable security definer set search_path = '' as $$
  select p.id, p.full_name, p.nickname, p.domains, p.year,
    coalesce(sum(c.points), 0),
    count(c.id) filter (where c.role = 'speaker'),
    count(c.id) filter (where c.role = 'speaker' and c.result = 'win'),
    count(c.id) filter (where c.role = 'adjudicator')
  from public.kronicle_profiles p
  left join public.kronicle_xp_claims c on c.user_id = p.id and c.status = 'approved'
  where p.status = 'approved' and public.kronicle_is_member()
  group by p.id
  order by 6 desc, p.full_name
$$;

do $$
declare t text;
begin
  foreach t in array array['admins','profiles','private','point_values','xp_claims','mocks','mock_scores',
    'announcements','resources','workshops','events','motions'] loop
    execute format('alter table public.kronicle_%s enable row level security', t);
    execute format('revoke all on public.kronicle_%s from anon', t);
  end loop;
  -- Content: members read, admins write.
  foreach t in array array['point_values','mocks','announcements','resources','workshops','events','motions'] loop
    execute format('create policy member_read on public.kronicle_%s for select to authenticated using (public.kronicle_is_member())', t);
    execute format('create policy admin_all on public.kronicle_%s for all to authenticated using (public.kronicle_is_admin()) with check (public.kronicle_is_admin())', t);
  end loop;
end $$;

grant select on public.kronicle_events to anon;
create policy public_read on public.kronicle_events for select to anon using (is_public);
create policy signed_in_public on public.kronicle_events for select to authenticated using (is_public);

create policy admin_read on public.kronicle_admins for select to authenticated using (public.kronicle_is_admin());

create policy read on public.kronicle_profiles for select to authenticated
  using (id = auth.uid() or public.kronicle_is_member());
create policy admin_update on public.kronicle_profiles for update to authenticated
  using (public.kronicle_is_admin()) with check (public.kronicle_is_admin());

create policy read on public.kronicle_private for select to authenticated
  using (id = auth.uid() or public.kronicle_is_admin());

create policy read on public.kronicle_xp_claims for select to authenticated
  using (user_id = auth.uid() or public.kronicle_is_admin());
create policy insert_own on public.kronicle_xp_claims for insert to authenticated
  with check (user_id = auth.uid() and public.kronicle_is_member());
create policy admin_update on public.kronicle_xp_claims for update to authenticated
  using (public.kronicle_is_admin()) with check (public.kronicle_is_admin());
create policy delete_pending on public.kronicle_xp_claims for delete to authenticated
  using ((user_id = auth.uid() and status = 'pending') or public.kronicle_is_admin());

create policy read on public.kronicle_mock_scores for select to authenticated using (
  public.kronicle_is_admin()
  or (status = 'approved' and public.kronicle_is_member())
  or exists (select 1 from public.kronicle_mocks m where m.id = mock_id and m.adjudicator_id = auth.uid()));
create policy adj_insert on public.kronicle_mock_scores for insert to authenticated with check (
  status = 'pending' and public.kronicle_is_member()
  and exists (select 1 from public.kronicle_mocks m where m.id = mock_id and m.adjudicator_id = auth.uid()));
create policy adj_update on public.kronicle_mock_scores for update to authenticated
  using (status = 'pending' and public.kronicle_is_member()
    and exists (select 1 from public.kronicle_mocks m where m.id = mock_id and m.adjudicator_id = auth.uid()))
  with check (status = 'pending'
    and exists (select 1 from public.kronicle_mocks m where m.id = mock_id and m.adjudicator_id = auth.uid()));
create policy adj_delete on public.kronicle_mock_scores for delete to authenticated
  using (status = 'pending' and public.kronicle_is_member()
    and exists (select 1 from public.kronicle_mocks m where m.id = mock_id and m.adjudicator_id = auth.uid()));
create policy admin_all on public.kronicle_mock_scores for all to authenticated
  using (public.kronicle_is_admin()) with check (public.kronicle_is_admin());

revoke execute on function
  public.kronicle_email(), public.kronicle_is_admin(), public.kronicle_is_allowed(), public.kronicle_is_member(),
  public.kronicle_me(), public.kronicle_register(text,text,int,text,text,text[]),
  public.kronicle_claim_guard(), public.kronicle_leaderboard()
  from public, anon;
grant execute on function
  public.kronicle_email(), public.kronicle_is_admin(), public.kronicle_is_allowed(), public.kronicle_is_member(),
  public.kronicle_me(), public.kronicle_register(text,text,int,text,text,text[]), public.kronicle_leaderboard()
  to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('kronicle-proofs','kronicle-proofs', false, 5242880, array['image/jpeg','image/png','image/webp','application/pdf']),
  ('kronicle-resources','kronicle-resources', false, 20971520, null);

create policy kronicle_proof_insert on storage.objects for insert to authenticated with check (
  bucket_id = 'kronicle-proofs' and (storage.foldername(name))[1] = auth.uid()::text and public.kronicle_is_member());
create policy kronicle_proof_read on storage.objects for select to authenticated using (
  bucket_id = 'kronicle-proofs' and ((storage.foldername(name))[1] = auth.uid()::text or public.kronicle_is_admin()));
create policy kronicle_res_read on storage.objects for select to authenticated using (
  bucket_id = 'kronicle-resources' and public.kronicle_is_member());
create policy kronicle_res_write on storage.objects for insert to authenticated with check (
  bucket_id = 'kronicle-resources' and public.kronicle_is_admin());
create policy kronicle_res_delete on storage.objects for delete to authenticated using (
  bucket_id = 'kronicle-resources' and public.kronicle_is_admin());

-- Public-to-members achievement history: no proof files or review notes.
create function public.kronicle_achievements(p_user uuid)
returns table (id uuid, tournament text, event_date date, role text, category text, result text, teammates text, points int)
language sql stable security definer set search_path = '' as $$
  select c.id, c.tournament, c.event_date, c.role, c.category, c.result, c.teammates, c.points
  from public.kronicle_xp_claims c
  where c.user_id = p_user and c.status = 'approved' and public.kronicle_is_member()
  order by c.event_date desc
$$;
revoke execute on function public.kronicle_achievements(uuid) from public, anon;
grant execute on function public.kronicle_achievements(uuid) to authenticated;
