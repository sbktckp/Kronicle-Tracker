-- This project does not grant table access by default. Row-level security still applies.
grant select, insert, update, delete on
  public.kronicle_admins, public.kronicle_profiles, public.kronicle_private, public.kronicle_point_values,
  public.kronicle_xp_claims, public.kronicle_mocks, public.kronicle_mock_scores, public.kronicle_announcements,
  public.kronicle_resources, public.kronicle_workshops, public.kronicle_events, public.kronicle_motions
to authenticated;
