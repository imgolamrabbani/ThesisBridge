-- Run as a project database administrator. Supabase Auth and Storage are required.
begin;

create schema if not exists extensions;
create schema if not exists research_private;
revoke all on schema research_private from public;
grant usage on schema research_private, extensions to anon, authenticated;
create extension if not exists pg_trgm with schema extensions;
set local search_path = pg_catalog, extensions, public;

create or replace function research_private.valid_items(items text[], max_length integer)
returns boolean
language sql immutable
set search_path = ''
as $$
  select cardinality(items) between 1 and 20
    and not exists (
      select 1 from unnest(items) as item
      where item is null or char_length(trim(item)) not between 1 and max_length
    );
$$;

create or replace function research_private.web_url(value text)
returns boolean
language sql immutable
set search_path = ''
as $$
  select value is null or (
    char_length(value) <= 2048
    and strpos(value, chr(92)) = 0
    and value ~* '^https?://[^[:space:]/?#@]+([/?#][^[:space:]]*)?$'
  );
$$;

create or replace function research_private.search_text(
  title text, authors text[], supervisor text, abstract text, keywords text[]
)
returns text
language sql immutable
set search_path = ''
as $$
  select lower(title || ' ' || array_to_string(authors, ' ') || ' ' ||
    coalesce(supervisor, '') || ' ' || array_to_string(keywords, ' ') || ' ' || abstract);
$$;

create or replace function research_private.search_document(
  title text, authors text[], supervisor text, abstract text, keywords text[]
)
returns tsvector
language sql immutable
set search_path = ''
as $$
  select setweight(to_tsvector('simple', title), 'A') ||
    setweight(to_tsvector('simple', array_to_string(keywords, ' ')), 'A') ||
    setweight(to_tsvector('simple', array_to_string(authors, ' ') || ' ' ||
      coalesce(supervisor, '')), 'B') ||
    setweight(to_tsvector('simple', abstract), 'C');
$$;

create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  slug text not null unique check (char_length(slug) <= 120 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  created_at timestamptz not null default now()
);

create table if not exists public.research_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  slug text not null unique check (char_length(slug) <= 120 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 1 and 120),
  role text not null default 'student' check (role in ('student', 'admin')),
  department_id uuid references public.departments(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.research_papers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid default auth.uid() references public.profiles(id) on delete set null,
  title text not null check (char_length(trim(title)) between 5 and 300),
  authors text[] not null check (research_private.valid_items(authors, 150)),
  supervisor text check (char_length(supervisor) <= 150),
  department_id uuid not null references public.departments(id),
  university text not null check (char_length(trim(university)) between 2 and 150),
  publication_year integer not null check (publication_year between 1900 and 2100),
  abstract text not null check (char_length(trim(abstract)) between 30 and 10000),
  keywords text[] not null check (research_private.valid_items(keywords, 80)),
  category_id uuid not null references public.research_categories(id),
  status text not null default 'draft' check (status in ('draft', 'pending', 'approved', 'rejected')),
  verification_status text not null default 'submitted'
    check (verification_status in ('submitted', 'verified', 'synthetic')),
  doi text check (doi is null or (char_length(doi) <= 150 and doi ~ '^10\.[0-9]{4,9}/[^[:space:]]+$')),
  source_url text check (research_private.web_url(source_url)),
  pdf_url text check (research_private.web_url(pdf_url)),
  dataset_url text check (research_private.web_url(dataset_url)),
  pdf_path text,
  dataset_path text,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz,
  search_text text generated always as (
    research_private.search_text(title, authors, supervisor, abstract, keywords)
  ) stored,
  search_document tsvector generated always as (
    research_private.search_document(title, authors, supervisor, abstract, keywords)
  ) stored,
  check ((status = 'approved') = (published_at is not null)),
  check (verification_status <> 'verified' or source_url is not null)
);

create table if not exists public.bookmarks (
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  paper_id uuid not null references public.research_papers(id) on delete cascade,
  list_type text not null default 'favorite' check (list_type in ('favorite', 'read_later')),
  created_at timestamptz not null default now(),
  primary key (user_id, paper_id, list_type)
);

alter table public.bookmarks
  add column if not exists list_type text not null default 'favorite';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.bookmarks'::regclass
      and conname = 'bookmarks_list_type_check'
  ) then
    alter table public.bookmarks
      add constraint bookmarks_list_type_check check (list_type in ('favorite', 'read_later'));
  end if;

  if exists (
    select 1 from pg_constraint
    where conrelid = 'public.bookmarks'::regclass
      and contype = 'p'
      and array_length(conkey, 1) = 2
  ) then
    alter table public.bookmarks drop constraint bookmarks_pkey;
    alter table public.bookmarks add primary key (user_id, paper_id, list_type);
  end if;
end $$;

create table if not exists public.submission_reviews (
  id uuid primary key default gen_random_uuid(),
  paper_id uuid not null references public.research_papers(id) on delete cascade,
  reviewer_id uuid references public.profiles(id) on delete set null,
  status text not null check (status in ('approved', 'rejected')),
  feedback text check (char_length(feedback) <= 2000),
  created_at timestamptz not null default now(),
  check (status <> 'rejected' or nullif(trim(feedback), '') is not null)
);

create index if not exists profiles_department_idx on public.profiles (department_id);
create index if not exists research_papers_search_document_idx on public.research_papers using gin (search_document);
create index if not exists research_papers_search_text_idx on public.research_papers using gin (search_text gin_trgm_ops);
create index if not exists research_papers_archive_idx on public.research_papers (publication_year desc, published_at desc, id)
  where status = 'approved';
create index if not exists research_papers_owner_idx on public.research_papers (owner_id, updated_at desc);
create index if not exists research_papers_department_idx on public.research_papers (department_id);
create index if not exists research_papers_category_idx on public.research_papers (category_id);
create index if not exists research_papers_review_queue_idx on public.research_papers (updated_at)
  where status = 'pending';
create index if not exists bookmarks_paper_idx on public.bookmarks (paper_id);
create index if not exists submission_reviews_paper_idx on public.submission_reviews (paper_id, created_at desc);
create index if not exists submission_reviews_reviewer_idx on public.submission_reviews (reviewer_id);

create or replace function research_private.update_timestamp()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end;
$$;

drop trigger if exists profiles_update_timestamp on public.profiles;
create trigger profiles_update_timestamp before update on public.profiles
  for each row execute function research_private.update_timestamp();

drop trigger if exists research_papers_update_timestamp on public.research_papers;
create trigger research_papers_update_timestamp before update on public.research_papers
  for each row execute function research_private.update_timestamp();

create or replace function research_private.create_profile()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(left(trim(new.raw_user_meta_data ->> 'display_name'), 120), ''), 'Researcher'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists researchhub_create_profile on auth.users;
create trigger researchhub_create_profile after insert on auth.users
  for each row execute function research_private.create_profile();

insert into public.profiles (id, display_name)
select id, coalesce(nullif(left(trim(raw_user_meta_data ->> 'display_name'), 120), ''), 'Researcher')
from auth.users
on conflict (id) do nothing;

create or replace function research_private.is_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

alter table public.departments enable row level security;
alter table public.research_categories enable row level security;
alter table public.profiles enable row level security;
alter table public.research_papers enable row level security;
alter table public.bookmarks enable row level security;
alter table public.submission_reviews enable row level security;

revoke all on public.departments, public.research_categories, public.profiles,
  public.research_papers, public.bookmarks, public.submission_reviews from anon, authenticated;
grant select on public.departments, public.research_categories, public.research_papers to anon, authenticated;
grant select on public.profiles, public.bookmarks, public.submission_reviews to authenticated;
grant insert (name, slug), update (name, slug), delete on public.departments, public.research_categories to authenticated;
grant update (display_name, department_id) on public.profiles to authenticated;
grant insert (id, owner_id, title, authors, supervisor, department_id, university, publication_year,
  abstract, keywords, category_id, status, doi, source_url, pdf_url, dataset_url) on public.research_papers to authenticated;
grant update (title, authors, supervisor, department_id, university, publication_year, abstract,
  keywords, category_id, status, doi, source_url, pdf_url, dataset_url, pdf_path, dataset_path)
  on public.research_papers to authenticated;
grant delete on public.research_papers to authenticated;
grant insert (user_id, paper_id, list_type), delete on public.bookmarks to authenticated;

drop policy if exists departments_read on public.departments;
create policy departments_read on public.departments for select to anon, authenticated using (true);
drop policy if exists departments_manage on public.departments;
create policy departments_manage on public.departments for all to authenticated
  using ((select research_private.is_admin())) with check ((select research_private.is_admin()));

drop policy if exists research_categories_read on public.research_categories;
create policy research_categories_read on public.research_categories for select to anon, authenticated using (true);
drop policy if exists research_categories_manage on public.research_categories;
create policy research_categories_manage on public.research_categories for all to authenticated
  using ((select research_private.is_admin())) with check ((select research_private.is_admin()));

drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated
  using (id = (select auth.uid()));
drop policy if exists profiles_edit on public.profiles;
create policy profiles_edit on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists research_papers_read on public.research_papers;
create policy research_papers_read on public.research_papers for select to anon, authenticated
  using (status = 'approved' or owner_id = (select auth.uid()) or (select research_private.is_admin()));
drop policy if exists research_papers_create on public.research_papers;
create policy research_papers_create on public.research_papers for insert to authenticated
  with check (owner_id = (select auth.uid()) and status = 'draft');
drop policy if exists research_papers_edit on public.research_papers;
create policy research_papers_edit on public.research_papers for update to authenticated
  using (owner_id = (select auth.uid()) and status in ('draft', 'rejected'))
  with check (owner_id = (select auth.uid()) and status in ('draft', 'pending'));
drop policy if exists research_papers_delete on public.research_papers;
create policy research_papers_delete on public.research_papers for delete to authenticated
  using (owner_id = (select auth.uid()) and status in ('draft', 'rejected'));

drop policy if exists bookmarks_read on public.bookmarks;
create policy bookmarks_read on public.bookmarks for select to authenticated
  using (user_id = (select auth.uid()));
drop policy if exists bookmarks_create on public.bookmarks;
create policy bookmarks_create on public.bookmarks for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (
    select 1 from public.research_papers where id = paper_id and status = 'approved'
  ));
drop policy if exists bookmarks_delete on public.bookmarks;
create policy bookmarks_delete on public.bookmarks for delete to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists reviews_read on public.submission_reviews;
create policy reviews_read on public.submission_reviews for select to authenticated
  using ((select research_private.is_admin()) or exists (
    select 1 from public.research_papers where id = paper_id and owner_id = (select auth.uid())
  ));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('research-files', 'research-files', false, 10485760, array[
  'application/pdf', 'application/json', 'application/zip', 'application/x-zip-compressed',
  'text/csv', 'text/tab-separated-values'
])
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create or replace function research_private.paper_storage_id(object_name text)
returns uuid
language sql immutable
set search_path = ''
as $$
  select case when split_part(object_name, '/', 2) ~
    '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    then split_part(object_name, '/', 2)::uuid end;
$$;

create or replace function research_private.read_research_object(object_name text)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.research_papers
    where id = research_private.paper_storage_id(object_name)
      and (
        owner_id = auth.uid()
        or research_private.is_admin()
        or (status = 'approved' and object_name in (pdf_path, dataset_path))
      )
  );
$$;

create or replace function research_private.write_research_object(object_name text, removing boolean)
returns boolean
language sql volatile security definer
set search_path = ''
as $$
  -- Serialize each object mutation with attachment replacement, submission, or deletion.
  select exists (
    select 1 from public.research_papers
    where id = research_private.paper_storage_id(object_name)
      and owner_id = auth.uid()
      and split_part(object_name, '/', 1) = owner_id::text
      and object_name ~* '^[^/]+/[^/]+/[a-z0-9_-][a-z0-9._-]{0,179}\.(pdf|csv|tsv|json|zip)$'
      and (
        (removing and pdf_path is distinct from object_name and dataset_path is distinct from object_name)
        or (not removing and status in ('draft', 'rejected'))
      )
    for share
  );
$$;

drop policy if exists research_files_read on storage.objects;
create policy research_files_read on storage.objects for select to anon, authenticated
  using (bucket_id = 'research-files' and research_private.read_research_object(name));
drop policy if exists research_files_upload on storage.objects;
create policy research_files_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'research-files' and research_private.write_research_object(name, false));
drop policy if exists research_files_standard_upload on storage.objects;
do $$
begin
  -- Where supported, require a live authenticated upload instead of a deferred upload token.
  if to_regprocedure('storage.allow_only_operation(text)') is not null then
    execute $policy$
      create policy research_files_standard_upload on storage.objects as restrictive for insert to authenticated
        with check (bucket_id <> 'research-files' or storage.allow_only_operation('storage.object.upload'))
    $policy$;
  end if;
end;
$$;
drop policy if exists research_files_remove on storage.objects;
create policy research_files_remove on storage.objects for delete to authenticated
  using (bucket_id = 'research-files' and research_private.write_research_object(name, true));

create or replace function research_private.check_attachments()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  object_prefix text := new.owner_id::text || '/' || new.id::text || '/';
begin
  if new.pdf_path is not null and (
    object_prefix is null or not starts_with(new.pdf_path, object_prefix)
    or new.pdf_path !~* '\.pdf$'
    or not exists (
      select 1 from storage.objects
      where bucket_id = 'research-files' and name = new.pdf_path and metadata->>'mimetype' = 'application/pdf'
    )
  ) then
    raise exception using errcode = '23514', message = 'Attach an existing PDF from this submission.';
  end if;

  if new.dataset_path is not null and (
    object_prefix is null or not starts_with(new.dataset_path, object_prefix)
    or new.dataset_path !~* '\.(csv|tsv|json|zip)$'
    or not exists (
      select 1 from storage.objects
      where bucket_id = 'research-files' and name = new.dataset_path
        and metadata->>'mimetype' = any (case lower(regexp_replace(name, '^.*\.', ''))
          when 'csv' then array['text/csv']
          when 'tsv' then array['text/tab-separated-values']
          when 'json' then array['application/json']
          when 'zip' then array['application/zip', 'application/x-zip-compressed']
        end)
    )
  ) then
    raise exception using errcode = '23514', message = 'Attach an existing CSV, TSV, JSON, or ZIP from this submission.';
  end if;
  return new;
end;
$$;

drop trigger if exists research_papers_check_attachments on public.research_papers;
create trigger research_papers_check_attachments
  before insert or update of pdf_path, dataset_path on public.research_papers
  for each row execute function research_private.check_attachments();

create or replace function research_private.require_attachment_cleanup()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  if old.owner_id is not null and exists (
    select 1 from storage.objects
    where bucket_id = 'research-files'
      and name like old.owner_id::text || '/' || old.id::text || '/%'
  ) then
    raise exception using errcode = '23514', message = 'Remove this submission’s uploaded files first.';
  end if;
  return old;
end;
$$;

drop trigger if exists research_papers_require_attachment_cleanup on public.research_papers;
create trigger research_papers_require_attachment_cleanup before delete on public.research_papers
  for each row execute function research_private.require_attachment_cleanup();

create or replace function public.review_submission(
  p_paper_id uuid,
  p_status text,
  p_feedback text default null
)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  feedback_text text := nullif(trim(p_feedback), '');
begin
  if not research_private.is_admin() then
    raise exception using errcode = '42501', message = 'Administrator access required.';
  end if;
  if p_status is null or p_status not in ('approved', 'rejected')
    or (p_status = 'rejected' and feedback_text is null)
    or char_length(feedback_text) > 2000 then
    raise exception using errcode = '22023', message = 'Choose approval or rejection and provide feedback for a rejection.';
  end if;

  update public.research_papers
  set status = p_status, published_at = case when p_status = 'approved' then clock_timestamp() end
  where id = p_paper_id and status = 'pending';

  if not found then
    raise exception using errcode = 'P0002', message = 'This submission is no longer pending.';
  end if;

  insert into public.submission_reviews (paper_id, reviewer_id, status, feedback)
  values (p_paper_id, auth.uid(), p_status, feedback_text);
end;
$$;

create or replace function public.archive_stats()
returns table (approved_count bigint, source_verified_count bigint, department_count bigint, dataset_count bigint)
language sql stable security invoker
set search_path = ''
as $$
  select count(*), count(*) filter (where verification_status = 'verified'),
    count(distinct department_id), count(*) filter (where dataset_path is not null or dataset_url is not null)
  from public.research_papers
  where status = 'approved';
$$;

create or replace function public.popular_categories(p_limit integer default 6)
returns table (id uuid, name text, slug text, paper_count bigint)
language sql stable security invoker
set search_path = ''
as $$
  select c.id, c.name, c.slug, count(*) as paper_count
  from public.research_categories c
  join public.research_papers p on p.category_id = c.id and p.status = 'approved'
  group by c.id, c.name, c.slug
  order by paper_count desc, c.name, c.id
  limit greatest(1, least(25, coalesce(p_limit, 6)));
$$;

create or replace function public.research_years()
returns table (publication_year integer)
language sql stable security invoker
set search_path = ''
as $$
  select distinct p.publication_year
  from public.research_papers p
  order by p.publication_year desc;
$$;

create or replace function public.search_research(
  p_query text default '',
  p_department_id uuid default null,
  p_category_id uuid default null,
  p_year integer default null,
  p_status text default 'approved',
  p_sort text default 'recent',
  p_limit integer default 12,
  p_offset integer default 0
)
returns table (
  id uuid, owner_id uuid, title text, authors text[], supervisor text, department_id uuid,
  university text, publication_year integer, abstract text, keywords text[], category_id uuid,
  status text, verification_status text, doi text, source_url text, pdf_url text, dataset_url text,
  pdf_path text, dataset_path text, featured boolean, created_at timestamptz, updated_at timestamptz,
  published_at timestamptz, department_name text, category_name text, total_count bigint
)
language sql stable security invoker
set search_path = ''
as $$
  with input as (
    select lower(trim(left(coalesce(p_query, ''), 300))) as terms
  ), parsed as (
    select terms, websearch_to_tsquery('simple', terms) as query,
      '%' || replace(replace(replace(terms, chr(92), chr(92) || chr(92)), '%', chr(92) || '%'),
        '_', chr(92) || '_') || '%' as substring
    from input
  )
  select p.id, p.owner_id, p.title, p.authors, p.supervisor, p.department_id, p.university,
    p.publication_year, p.abstract, p.keywords, p.category_id, p.status, p.verification_status,
    p.doi, p.source_url, p.pdf_url, p.dataset_url, p.pdf_path, p.dataset_path, p.featured,
    p.created_at, p.updated_at, p.published_at, d.name, c.name, count(*) over ()
  from public.research_papers p
  join public.departments d on d.id = p.department_id
  join public.research_categories c on c.id = p.category_id
  cross join parsed
  where (p_status is null or p_status = 'all' or p.status = p_status)
    and (p_department_id is null or p.department_id = p_department_id)
    and (p_category_id is null or p.category_id = p_category_id)
    and (p_year is null or p.publication_year = p_year)
    and (parsed.terms = '' or p.search_document @@ parsed.query or p.search_text like parsed.substring)
  order by
    case when p_sort = 'relevance' and parsed.terms <> '' then ts_rank_cd(p.search_document, parsed.query) end desc,
    case when p_sort = 'title' then lower(p.title) end asc,
    case when p_sort = 'oldest' then p.publication_year end asc,
    case when p_sort = 'oldest' then coalesce(p.published_at, p.created_at) end asc,
    p.publication_year desc, coalesce(p.published_at, p.created_at) desc, p.id
  limit greatest(1, least(100, coalesce(p_limit, 12)))
  offset greatest(0, least(100000, coalesce(p_offset, 0)));
$$;

create or replace function public.similar_research(
  p_idea text,
  p_limit integer default 6,
  p_exclude_id uuid default null
)
returns table (
  paper_id uuid, title text, publication_year integer, category_name text,
  score numeric, matching_keywords text[], verification_status text
)
language sql stable security invoker
set search_path = pg_catalog, extensions, public
as $$
  with input as (
    select trim(regexp_replace(lower(left(coalesce(p_idea, ''), 1000)), '[^[:alnum:]]+', ' ', 'g')) as idea
  ), matches as (
    select p.id, p.title, p.publication_year, c.name, p.verification_status,
      array(
        select keyword from unnest(p.keywords) as keyword
        where strpos(' ' || input.idea || ' ',
          ' ' || trim(regexp_replace(lower(keyword), '[^[:alnum:]]+', ' ', 'g')) || ' ') > 0
      ) as keywords,
      greatest(similarity(lower(p.title), input.idea), word_similarity(input.idea, lower(p.title)) * 0.75) as title_match,
      word_similarity(input.idea, left(lower(p.abstract), 2500)) as abstract_match
    from public.research_papers p
    join public.research_categories c on c.id = p.category_id
    cross join input
    where p.status = 'approved' and p.id is distinct from p_exclude_id
      and char_length(input.idea) >= 5
  ), ranked as (
    select matches.*,
      least(1.0, 0.65 * title_match + 0.20 * abstract_match + 0.35 * least(cardinality(keywords), 3) / 3.0) as similarity_score
    from matches
  )
  select id, ranked.title, ranked.publication_year, name, round((similarity_score * 100)::numeric, 1),
    keywords, ranked.verification_status
  from ranked
  where similarity_score >= 0.14
  order by similarity_score desc, ranked.publication_year desc, id
  limit greatest(1, least(25, coalesce(p_limit, 6)));
$$;

revoke execute on all functions in schema research_private from public, anon, authenticated;
grant execute on function research_private.valid_items(text[], integer), research_private.web_url(text),
  research_private.search_text(text, text[], text, text, text[]),
  research_private.search_document(text, text[], text, text, text[])
  to authenticated;
grant execute on function research_private.is_admin(), research_private.read_research_object(text)
  to anon, authenticated;
grant execute on function research_private.write_research_object(text, boolean) to authenticated;

revoke execute on function public.review_submission(uuid, text, text) from public, anon, authenticated;
grant execute on function public.review_submission(uuid, text, text) to authenticated;
revoke execute on function public.archive_stats(), public.popular_categories(integer), public.research_years(),
  public.search_research(text, uuid, uuid, integer, text, text, integer, integer),
  public.similar_research(text, integer, uuid) from public, anon, authenticated;
grant execute on function public.archive_stats(), public.popular_categories(integer), public.research_years(),
  public.search_research(text, uuid, uuid, integer, text, text, integer, integer),
  public.similar_research(text, integer, uuid) to anon, authenticated;

notify pgrst, 'reload schema';
commit;
