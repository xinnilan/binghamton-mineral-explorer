alter table public.specimens
  add column if not exists inventory_sync_id text unique,
  add column if not exists notes text,
  add column if not exists classification text,
  add column if not exists classification_subgroup text,
  add column if not exists formula text,
  add column if not exists crystal_system text;
