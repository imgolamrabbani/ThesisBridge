import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Search } from "lucide-react";
import { ArchiveFilters } from "@/components/archive-filters";
import { PageState } from "@/components/page-state";
import { ResearchRow } from "@/components/research-card";
import { hasSupabase, universityName } from "@/lib/config";
import { type Paper, listTaxonomy } from "@/lib/research";
import { createClient } from "@/lib/supabase/server";

const pageSize = 9;
const sorts = { recent: "Most recent", oldest: "Oldest first", relevance: "Relevance", title: "Title A–Z" };
const statuses = { approved: "Approved", all: "All visible", draft: "Draft", pending: "Pending", rejected: "Rejected" };
type SearchParams = Record<string, string | string[] | undefined>;
export type ArchiveProps = { searchParams: Promise<SearchParams> };

function value(input: string | string[] | undefined, length = 160) {
  return (Array.isArray(input) ? input[0] : input)?.trim().slice(0, length) ?? "";
}

function archiveHref(params: Record<string, string | number | null | undefined>) {
  const search = new URLSearchParams();
  for (const [key, input] of Object.entries(params)) {
    if (input !== null && input !== undefined && input !== "") search.set(key, String(input));
  }
  const query = search.toString();
  return query ? `/research?${query}` : "/research";
}

export function Archive({ searchParams }: ArchiveProps) {
  return (
    <div className="shell archive">
      <div className="archive-heading">
        <h1>Research Repository</h1>
        <p>{universityName ? `Browse theses and publications associated with ${universityName}.` : "Browse theses, publications, and research projects."}</p>
      </div>
      <Suspense fallback={<ArchiveLoading />}>
        <ArchiveContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function ArchiveLoading() {
  return (
    <div className="archive-loading" role="status" aria-busy="true">
      <span className="sr-only">Loading research records</span>
      <div className="skeleton-search" />
      {[1, 2, 3, 4].map((index) => <div className="skeleton-row" key={index}><span /><span /><span /></div>)}
    </div>
  );
}

async function ArchiveContent({ searchParams }: ArchiveProps) {
  const params = await searchParams;
  const query = value(params.q);
  const department = value(params.department);
  const category = value(params.category);
  const parsedYear = Number(value(params.year, 4));
  const year = Number.isInteger(parsedYear) && parsedYear >= 1900 && parsedYear <= 2100 ? parsedYear : null;
  const requestedSort = value(params.sort);
  const sort = Object.hasOwn(sorts, requestedSort) ? requestedSort : query ? "relevance" : "recent";
  const requestedPage = Number(value(params.page, 6));
  const page = Number.isInteger(requestedPage) ? Math.min(10_000, Math.max(1, requestedPage)) : 1;
  const supabase = hasSupabase ? await createClient() : null;
  const [taxonomy, auth, yearOptions] = supabase ? await Promise.all([
    listTaxonomy(supabase),
    supabase.auth.getClaims(),
    supabase.rpc("research_years"),
  ]) : [null, null, null];
  const signedIn = Boolean(auth?.data?.claims.sub);
  const requestedStatus = value(params.status);
  const status = signedIn && Object.hasOwn(statuses, requestedStatus) ? requestedStatus : "approved";
  const activeDepartment = taxonomy?.departments.find((row) => row.slug === department);
  const activeCategory = taxonomy?.categories.find((row) => row.slug === category);
  const result = supabase && await supabase.rpc("search_research", {
    p_query: query, p_department_id: activeDepartment?.id ?? null, p_category_id: activeCategory?.id ?? null,
    p_year: year, p_status: status, p_sort: sort, p_limit: pageSize, p_offset: (page - 1) * pageSize,
  });
  const papers = (result?.data ?? []) as Array<Paper & { total_count: number }>;
  const total = Number(papers[0]?.total_count ?? 0);
  const lastPage = Math.ceil(total / pageSize);
  const activeFilterCount = [department, category, year, status !== "approved"].filter(Boolean).length;
  const hasFilters = activeFilterCount > 0;
  const years = new Set<number>((yearOptions?.data as { publication_year: number }[] | null)?.map((row) => row.publication_year) ?? []);
  if (yearOptions?.error) {
    for (let candidate = new Date().getUTCFullYear(); candidate >= 1900; candidate--) years.add(candidate);
  }
  if (year) years.add(year);
  const isInitialized = !["PGRST202", "PGRST205", "42P01"].includes(result?.error?.code ?? "");
  const resultHref = (nextPage?: number) => archiveHref({ q: query, department, category, year, status: status === "approved" ? null : status, sort: requestedSort ? sort : null, page: nextPage });

  return (
    <>
      <form className="archive-form" action="/research" method="get" role="search" key={resultHref()}>
        <div className="archive-search">
          <label htmlFor="repository-query" className="sr-only">Search research</label>
          <div className="archive-search-field">
            <Search size={18} aria-hidden="true" />
            <input name="q" id="repository-query" type="search" defaultValue={query} maxLength={160} placeholder="Title, author, or keyword" />
          </div>
          <button type="submit" className="button button-primary">Search</button>
        </div>
        <ArchiveFilters activeCount={activeFilterCount}>
          <div className="field">
            <label htmlFor="department">Department</label>
            <select name="department" id="department" defaultValue={activeDepartment?.slug ?? (department || "")}>
              <option value="">All departments</option>
              {department && !activeDepartment && <option value={department}>Unavailable department</option>}
              {taxonomy?.departments.map((row) => <option value={row.slug} key={row.id}>{row.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="category">Research domain</label>
            <select name="category" id="category" defaultValue={activeCategory?.slug ?? (category || "")}>
              <option value="">All domains</option>
              {category && !activeCategory && <option value={category}>Unavailable domain</option>}
              {taxonomy?.categories.map((row) => <option value={row.slug} key={row.id}>{row.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="year">Year</label>
            <select name="year" id="year" defaultValue={year ?? ""}>
              <option value="">All years</option>
              {[...years].sort((a, b) => b - a).map((candidate) => <option value={candidate} key={candidate}>{candidate}</option>)}
            </select>
          </div>
          {signedIn && <div className="field">
            <label htmlFor="status">Record status</label>
            <select name="status" id="status" defaultValue={status}>
              {Object.entries(statuses).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
            </select>
          </div>}
          <div className="field">
            <label htmlFor="sort">Sort by</label>
            <select name="sort" id="sort" defaultValue={requestedSort && Object.hasOwn(sorts, requestedSort) ? sort : ""}>
              <option value="">{query ? "Relevance (default)" : "Most recent (default)"}</option>
              {Object.entries(sorts).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
            </select>
          </div>
          <button type="submit" className="button button-secondary">Apply filters</button>
        </ArchiveFilters>
      </form>
      <section className="archive-results" aria-labelledby="results-heading">
        <div className="results-header">
          <div>
            <h2 id="results-heading">{query ? `Results for “${query}”` : "Research records"}</h2>
            {result && !result.error && (page === 1 || papers.length > 0) && <span className="results-count">{total.toLocaleString("en")} {total === 1 ? "record" : "records"}</span>}
          </div>
          {hasFilters && <Link className="text-link clear-filters" href={archiveHref({ q: query, sort: requestedSort ? sort : null })}>Clear filters</Link>}
        </div>
        {result && !result.error && (taxonomy?.error || yearOptions?.error || (department && !activeDepartment) || (category && !activeCategory)) && (
          <p className="archive-notice" role="status">Some filters are unavailable. The list shows results using the other selections.</p>
        )}
        {!result || result.error ? (
          <PageState problem title="Research records could not be loaded" message={!isInitialized ? "The catalog database has not been set up yet." : "The catalog is temporarily unavailable. Your search and filters are preserved."} action={{ label: "Try again", reload: true, href: resultHref(page > 1 ? page : undefined) }} />
        ) : !papers.length ? (
          <PageState
            title={page > 1 ? "This page has no records" : query || hasFilters ? "No matching records" : "No research records yet"}
            message={page > 1 ? "Go to the first page to see the available results." : query || hasFilters ? "Try different search terms or clear your filters." : "Published records will appear here."}
            action={page > 1 ? { label: "First page", href: resultHref() } : query || hasFilters ? { label: "View all research", href: "/research" } : undefined}
          />
        ) : (
          <div className="repository-results">{papers.map((paper) => <ResearchRow key={paper.id} paper={paper} />)}</div>
        )}
        {lastPage > 1 && <nav aria-label="Search result pages" className="pagination">
          {page > 1 ? <Link className="button button-secondary" href={resultHref(page - 1)}><ArrowLeft size={16} /> Previous</Link> : <span />}
          <span>Page {page} of {lastPage}</span>
          {page < lastPage ? <Link className="button button-secondary" href={resultHref(page + 1)}>Next <ArrowRight size={16} /></Link> : <span />}
        </nav>}
      </section>
    </>
  );
}
