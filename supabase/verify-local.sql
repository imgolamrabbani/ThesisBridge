-- Run through scripts/verify-database.sh in a disposable database.
begin;

create function public.verify_test(ok boolean, scenario text) returns void
language plpgsql
as $$
begin
  if ok is not true then
    raise exception 'Failed: %', scenario;
  end if;
  raise notice 'Passed: %', scenario;
end;
$$;

insert into auth.users (id, raw_user_meta_data) values
  ('10000000-0000-0000-0000-000000000001', '{"display_name":"Sample Student"}'),
  ('10000000-0000-0000-0000-000000000002', '{"display_name":"Other Student"}'),
  ('10000000-0000-0000-0000-000000000003', '{"display_name":"Demo Reviewer"}');
update public.profiles set role = 'admin' where id = '10000000-0000-0000-0000-000000000003';

set local role anon;
select public.verify_test((select approved_count = 24 and source_verified_count = 0 and department_count = 8 from public.archive_stats()), 'archive stats from 24 approved demo papers');
select public.verify_test((select array_agg(publication_year) = array[2026,2025,2024,2023,2022] from public.research_years()), 'descending publication year filter values');
select public.verify_test((select count(*) = 9 and max(total_count) = 24 from public.search_research(p_limit=>9,p_offset=>9)), '9-item archive pagination with total');
select public.verify_test((select count(*) > 0 from public.search_research(p_query=>'building')), 'full-text archive search');
select public.verify_test((select count(*) > 0 from public.similar_research('Campus building energy demand and weather occupancy forecasting')), 'topic similarities for an overlapping idea');
select public.verify_test((select count(*) = 0 from public.similar_research('zzzz quuxxyy qqqqppp')), 'topic explorer no-match results');
select public.verify_test((select count(*) > 0 and bool_and(publication_year = 2025) from public.search_research(p_year=>2025)), 'archive year filtering');
select public.verify_test((select count(*) > 0 from public.search_research(p_department_id=>(select id from public.departments where slug = 'computer-science'))), 'archive department filtering');
select public.verify_test((select count(*) > 0 from public.search_research(p_category_id=>(select id from public.research_categories where slug = 'information-retrieval'))), 'archive category filtering');
select public.verify_test((select count(*) = 0 from public.search_research(p_status=>'pending')), 'private archive status filtering');

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000001', true);
select public.verify_test((select count(*) = 1 and max(display_name) = 'Sample Student' and max(role) = 'student' from public.profiles), 'signup profile trigger and isolated profile access');
select public.verify_test(not has_column_privilege('public.profiles', 'role', 'UPDATE'), 'profile role is server-managed');
update public.profiles set display_name = 'Revised Student';
insert into public.research_papers (
  id, title, authors, supervisor, department_id, university, publication_year, abstract, keywords, category_id
)
select new_papers.id, 'SQL Verification Submission', array['Sample Student'], 'Demo Mentor',
  department_id, 'Demonstration collection', 2026, 'This test description verifies student research submission workflow.',
  array['Verification'], category_id
from public.research_papers
cross join unnest(array['20000000-0000-0000-0000-000000000001'::uuid, '20000000-0000-0000-0000-000000000002'::uuid]) as new_papers(id)
where research_papers.id = (select min(id::text)::uuid from public.research_papers);

select public.verify_test((select count(*) = 2 from public.research_papers where owner_id = auth.uid() and status='draft'), 'student can create drafts with owned IDs');
select set_config('test.storage.operation', 'storage.object.sign_upload_url', true);
do $$
begin
  begin
    insert into storage.objects (bucket_id, name, metadata) values
      ('research-files', '10000000-0000-0000-0000-000000000001/20000000-0000-0000-0000-000000000001/deferred.pdf', '{"mimetype":"application/pdf","size":21}');
    raise exception 'Deferred upload authorization unexpectedly succeeded';
  exception when insufficient_privilege then
    perform public.verify_test(true, 'Storage operation policy permits signed-in standard uploads only');
  end;
end $$;
select set_config('test.storage.operation', 'storage.object.upload', true);
insert into storage.objects (bucket_id, name, metadata) values
  ('research-files', '10000000-0000-0000-0000-000000000001/20000000-0000-0000-0000-000000000001/report.pdf', '{"mimetype":"application/pdf","size":21}'),
  ('research-files', '10000000-0000-0000-0000-000000000001/20000000-0000-0000-0000-000000000001/data.csv', '{"mimetype":"text/csv","size":21}'),
  ('research-files', '10000000-0000-0000-0000-000000000001/20000000-0000-0000-0000-000000000002/draft.pdf', '{"mimetype":"application/pdf","size":21}');

update public.research_papers set status = 'pending',
  pdf_path = '10000000-0000-0000-0000-000000000001/20000000-0000-0000-0000-000000000001/report.pdf',
  dataset_path = '10000000-0000-0000-0000-000000000001/20000000-0000-0000-0000-000000000001/data.csv'
where id = '20000000-0000-0000-0000-000000000001';
update public.research_papers set status = 'pending' where id = '20000000-0000-0000-0000-000000000002';
select public.verify_test((select count(*) = 2 from public.research_papers where owner_id = auth.uid() and status='pending'), 'attach PDF and dataset and submit for review');
do $$
declare changed integer;
begin
  update public.research_papers set title = 'Later title' where id = '20000000-0000-0000-0000-000000000001';
  get diagnostics changed = row_count;
  perform public.verify_test(changed = 0, 'pending submission is read-only for owner');
  delete from storage.objects where name like '%/report.pdf';
  get diagnostics changed = row_count;
  perform public.verify_test(changed = 0, 'owner cannot delete a bound file');
  begin
    perform public.review_submission('20000000-0000-0000-0000-000000000001', 'approved');
    raise exception 'Student review unexpectedly succeeded';
  exception when insufficient_privilege then
    perform public.verify_test(true, 'review RPC is administrator-only');
  end;
end $$;

select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000002', true);
select public.verify_test((select count(*) = 0 from public.research_papers where status='pending'), 'other student cannot read pending submissions');
select public.verify_test((select count(*) = 0 from storage.objects), 'other student cannot read private Storage objects');
do $$
declare changed integer;
begin
  update public.research_papers set title = 'Later title' where id = '20000000-0000-0000-0000-000000000001';
  get diagnostics changed = row_count;
  perform public.verify_test(changed = 0, 'other student cannot update someone else’s paper');
end $$;

select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000003', true);
select public.verify_test((select count(*) = 2 from public.research_papers where status='pending'), 'reviewer can see pending queue');
select public.verify_test((select count(*) = 3 from storage.objects), 'reviewer can read pending research files');
select public.review_submission('20000000-0000-0000-0000-000000000001', 'approved');
select public.review_submission('20000000-0000-0000-0000-000000000002', 'rejected', 'Add source citations.');
select public.verify_test((select count(*) = 2 from public.submission_reviews), 'admin approval and rejection are audited');
insert into public.departments (name, slug) values ('Test Studies', 'test-studies');
select public.verify_test((select count(*) = 1 from public.departments where slug = 'test-studies'), 'admin catalog management');

set local role anon;
select set_config('request.jwt.claim.sub', '', true);
select public.verify_test((select count(*) = 1 from public.research_papers where title='SQL Verification Submission' and status='approved'), 'approved paper publicly readable');
select public.verify_test((select count(*) = 2 from storage.objects), 'anonymous users can read only approved attached objects');
select public.verify_test((select dataset_count = 1 from public.archive_stats()), 'dataset count includes approved attachment');
select public.verify_test((select count(*) = 1 from public.search_research(p_query=>'demo mentor')), 'archive supervisor search');
select public.verify_test((select count(*) = 1 from public.search_research(p_query=>'sample student')), 'archive author search');

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000001', true);
select public.verify_test((select count(*) = 1 from public.submission_reviews where feedback = 'Add source citations.' and status = 'rejected'), 'owner can see own rejection feedback');
update public.research_papers set status = 'draft' where id = '20000000-0000-0000-0000-000000000002';
select public.verify_test((select count(*) = 1 from public.submission_reviews where feedback = 'Add source citations.'), 'draft revision retains review history');
delete from storage.objects where name like '%/draft.pdf';
delete from public.research_papers where id = '20000000-0000-0000-0000-000000000002';
select public.verify_test((select count(*) = 0 from public.research_papers where id = '20000000-0000-0000-0000-000000000002'), 'student can clean detached storage and delete a draft');

select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000002', true);
insert into public.bookmarks (paper_id, list_type) values ('20000000-0000-0000-0000-000000000001', 'favorite');
insert into public.bookmarks (paper_id, list_type) values ('20000000-0000-0000-0000-000000000001', 'read_later');
select public.verify_test((select count(*) = 2 from public.bookmarks where user_id = auth.uid()), 'student can favorite and add an approved paper to read later');
delete from public.bookmarks where paper_id = '20000000-0000-0000-0000-000000000001';
select public.verify_test((select count(*) = 0 from public.bookmarks), 'student can remove owned bookmarks');
rollback;
