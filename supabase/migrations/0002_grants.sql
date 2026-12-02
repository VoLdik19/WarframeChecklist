-- Newer Supabase projects no longer grant table privileges to the API roles automatically
-- ("permission denied for table user_progress"). RLS policies still restrict rows to their owner.
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.user_progress to authenticated;
-- Logged-out visitors never touch the table (the app stores their progress in localStorage).
revoke all on table public.user_progress from anon;
