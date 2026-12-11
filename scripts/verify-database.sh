#!/usr/bin/env bash
set -euo pipefail

repository_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)
postgres_bin=$(pg_config --bindir)
test_dir=$(mktemp -d "${TMPDIR:-/tmp}/thesisbridge-db.XXXXXX")
mkdir "$test_dir/socket"

stop_database() {
  "$postgres_bin/pg_ctl" -D "$test_dir/data" -m fast -w stop >/dev/null 2>&1 || true
  rm -rf -- "$test_dir"
}
trap stop_database EXIT

"$postgres_bin/initdb" -D "$test_dir/data" -A trust -E UTF8 --locale=C >/dev/null
"$postgres_bin/pg_ctl" -D "$test_dir/data" -l "$test_dir/server.log" \
  -o "-c listen_addresses='' -c unix_socket_directories='$test_dir/socket'" -w start >/dev/null
database=( "$postgres_bin/psql" -X -v ON_ERROR_STOP=1 -h "$test_dir/socket" postgres )

# Stand in for the Supabase Auth and Storage relations required by setup.sql.
"${database[@]}" -q <<'SQL'
create role anon;
create role authenticated;
create schema auth;
create schema storage;
grant usage on schema auth, storage to anon, authenticated;
create table auth.users (id uuid primary key, raw_user_meta_data jsonb);
create function auth.uid() returns uuid
language sql stable
as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (
  id uuid default gen_random_uuid() primary key,
  bucket_id text not null references storage.buckets(id),
  name text not null,
  metadata jsonb not null default '{}',
  unique (bucket_id, name)
);
alter table storage.objects enable row level security;
grant select on storage.objects to anon, authenticated;
grant insert, delete on storage.objects to authenticated;
create function storage.allow_only_operation(operation text) returns boolean
language sql stable
as $$ select current_setting('test.storage.operation', true) = operation $$;
SQL

for run in 1 2; do
  "${database[@]}" -q -f "$repository_dir/supabase/setup.sql" -f "$repository_dir/supabase/seed.sql"
done

"${database[@]}" -q -t -f "$repository_dir/supabase/verify-local.sql" >/dev/null
