-- XP for taking part, separate from breaking. Claims still need admin approval.
alter table public.kronicle_point_values
  drop constraint kronicle_point_values_category_check,
  drop constraint kronicle_point_values_result_check,
  add constraint kronicle_point_values_category_check
    check (category in ('novice','open','adjudication','participation')),
  add constraint kronicle_point_values_result_check
    check (result in ('break','octo','quarter','semi','final','win','internal_mock','cross_mock','comp','kronicle_comp'));

insert into public.kronicle_point_values values
  ('participation','internal_mock',2),
  ('participation','cross_mock',3),
  ('participation','comp',8),
  ('participation','kronicle_comp',10);

alter table public.kronicle_xp_claims
  drop constraint kronicle_xp_claims_category_check,
  drop constraint kronicle_xp_claims_result_check,
  drop constraint kronicle_xp_claims_role_check,
  drop constraint kronicle_xp_claims_check2,
  add constraint kronicle_xp_claims_category_check
    check (category in ('novice','open','adjudication','participation')),
  add constraint kronicle_xp_claims_result_check
    check (result in ('break','octo','quarter','semi','final','win','internal_mock','cross_mock','comp','kronicle_comp')),
  add constraint kronicle_xp_claims_role_check
    check (role in ('speaker','adjudicator','participant')),
  add constraint kronicle_xp_claims_participant_check
    check ((role = 'participant') = (category = 'participation')),
  add constraint kronicle_xp_claims_stage_check check (
    case role
      when 'speaker' then result in ('break','octo','quarter','semi','final','win')
      when 'adjudicator' then result = 'break'
      else result in ('internal_mock','cross_mock','comp','kronicle_comp')
    end);
