create table if not exists cvs (
  id               uuid primary key default gen_random_uuid(),
  template_slug    text not null,
  template_version int  not null,
  title            text not null default 'Untitled CV',
  data             jsonb not null default '{}'::jsonb,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
