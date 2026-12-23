-- Personal info plus an ordered list of sections (see lib/sections/content.ts).
-- "data" stays until the current wizard is replaced.
alter table cvs
  add column if not exists content jsonb not null default '{"personal": {}, "sections": []}'::jsonb;
