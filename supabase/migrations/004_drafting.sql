-- Adds Drafting as a fourth member domain.
alter table public.kronicle_profiles drop constraint kronicle_profiles_domains_check;
alter table public.kronicle_profiles add constraint kronicle_profiles_domains_check check (
  cardinality(domains) between 1 and 2
  and domains <@ array['tech','graphics','outreach','drafting']::text[]
  and (cardinality(domains) = 1 or domains[1] <> domains[2]));
