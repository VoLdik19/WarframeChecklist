-- New progress kinds: Landing Craft parts and the free-form notepad (text stored in `meta`).
alter table public.user_progress drop constraint if exists user_progress_kind_check;
alter table public.user_progress
  add constraint user_progress_kind_check
  check (kind in ('prime_part', 'mastered', 'subsumed', 'mod', 'landing_part', 'note'));
