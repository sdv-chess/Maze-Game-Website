-- Deep Delve: cross-device sync of streak, streak freezes, tokens, stash and settings.
-- Run once in your Supabase project's SQL editor. Safe to run again.
--
-- The game stores all of that as one JSON object on the signed-in player's own
-- `accounts` row. It reuses the existing row-level-security update policy that
-- already lets players update their own account, so no new policy is needed.

alter table accounts add column if not exists game_state jsonb;

-- Already added by earlier features; included so a fresh project gets everything:
alter table accounts add column if not exists battle_history jsonb default '[]'::jsonb;
