import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Search, SlidersHorizontal } from "lucide-react";
import { PageState } from "@/components/page-state";
import { ResearchCard } from "@/components/research-card";
import { hasSupabase } from "@/lib/config";
import { type Paper, listTaxonomy } from "@/lib/research";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Research Repository" };
const pageSize = 9;
const sorts = { recent: "Most recent", oldest: "Oldest first", relevance: "Relevance", title: "Title A–Z" };
const statuses = { approved: "Approved", all: "All visible", draft: "Draft", pending: "Pending", rejected: "Rejected" };
type SearchParams = Record<string, string | string[] | undefined>;

function value(input: string | string[] | undefined, length = 80) {
  return (Array.isArray(input) ? input[0] : input)?.trim().slice(0, length) ?? "";
}

export default async function ResearchPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const query = value(params.q, 160);
  const department = value(params.department);
  const category = value(params.category);
  const parsedYear = Number(value(params.year, 4));
  const year = Number.isInteger(parsedYear) && parsedYear >= 1900 && parsedYear <= 2100 ? parsedYear : null;
  const sortValue = value(params.sort);
  const sort = Object.hasOwn(sorts, sortValue) ? sortValue : query ? "relevance" : "recent";
  const page = Math.min(10_000, Math.max(1, Number.parseInt(value(params.page, 5), 10) || 1));
  const supabase = hasSupabase ? await createClient() : null;
  const [taxonomy, auth, yearOptions] = supabase ? await Promise.all([
    listTaxonomy(supabase),
    supabase.auth.getClaims(),
    supabase.rpc("research_years"),
  ]) : [null, null, null];
  const signedIn = Boolean(auth?.data?.claims.sub);
  const statusValue = value(params.status);
  const status = signedIn && Object.hasOwn(statuses, statusValue) ? statusValue : "approved";
  const activeDepartment = taxonomy?.departments.find((row) => row.slug === department);
  const activeCategory = taxonomy?.categories.find((row) => row.slug === category);
  const result = supabase && await supabase.rpc("search_research", {
    p_query: query, p_department_id: activeDepartment?.id ?? null, p_category_id: activeCategory?.id ?? null,
    p_year: year, p_status: status, p_sort: sort, p_limit: pageSize, p_offset: (page - 1) * pageSize,
  });

  const papers = (result?.data ?? []) as Array<Paper & { total_count: number }>;
  const total = Number(papers[0]?.total_count ?? 0);
  const lastPage = Math.ceil(total / pageSize);
  const filtered = Boolean(query || activeDepartment || activeCategory || year || status !== "approved");
  const years = new Set<number>((yearOptions?.data as { publication_year: number }[] | null)?.map((row) => row.publication_year) ?? []);
  if (years.size === 0) {
    for (let candidate = 2100; candidate >= 1900; candidate--) years.add(candidate);
  }
  if (year) years.add(year);

  function pageLink(nextPage: number) {
    const target = new URLSearchParams({ sort, page: String(nextPage) });
    if (query) target.set("q", query);
    if (activeDepartment) target.set("department", activeDepartment.slug);
    if (activeCategory) target.set("category", activeCategory.slug);
    if (year) target.set("year", String(year));
    if (status !== "approved") target.set("status", status);
    return `/research?${target}`;
  }

  return (
    <>
      <section className="page-intro"><div className="shell">
        <p className="eyebrow">Discover research</p>
        <h1>Research Repository</h1>
        <p>Find theses and research projects by topic, author, or department.</p>
      </div></section>
      <div className="shell content-section repository-layout">
        <form className="filter-panel panel" action="/research" method="get" role="search">
          <h2><SlidersHorizontal size={17} /> Search and filter</h2>
          <div className="field">
            <label htmlFor="repository-query">Search terms</label>
            <input name="q" id="repository-query" type="search" defaultValue={query} maxLength={160} placeholder="Title, author, or keyword" />
          </div>
          <div className="field">
            <label htmlFor="department">Department</label>
            <select name="department" id="department" defaultValue={activeDepartment?.slug ?? ""}>
              <option value="">All departments</option>
              {taxonomy?.departments.map((row) => <option value={row.slug} key={row.id}>{row.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="category">Research domain</label>
            <select name="category" id="category" defaultValue={activeCategory?.slug ?? ""}>
              <option value="">All domains</option>
              {taxonomy?.categories.map((row) => <option value={row.slug} key={row.id}>{row.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="year">Publication year</label>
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
            <select name="sort" id="sort" defaultValue={sort}>
              {Object.entries(sorts).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
            </select>
          </div>
          <button type="submit" className="button button-primary"><Search size={16} /> Apply filters</button>
          {filtered && <Link href="/research" className="text-link">Clear filters</Link>}
        </form>
        <section aria-labelledby="results-heading">
          <div className="results-header">
            <h2 id="results-heading">{query ? `Results for “${query}”` : "Research records"}</h2>
            {result && !result.error && page === 1 && <span>{total.toLocaleString("en")} {total === 1 ? "record" : "records"}</span>}
            {result && !result.error && page > 1 && papers.length > 0 && <span>{total.toLocaleString("en")} records</span>}
          </div>
          {!result || result.error || taxonomy?.error ? (
            <PageState problem title="Research records could not be loaded" message="Please try again in a moment." />
          ) : !papers.length ? (
            <PageState title={page > 1 ? "This page has no records" : "No matching records"} message={page > 1 ? "Go to the first page to see the available results." : "Try a different search term or remove a filter."} action={{ label: page > 1 ? "First page" : "View all research", href: page > 1 ? pageLink(1) : "/research" }} />
          ) : (
            <div className="repository-results">{papers.map((paper) => <ResearchCard key={paper.id} paper={paper} />)}</div>
          )}
          {lastPage > 1 && <nav aria-label="Search result pages" className="pagination">
            {page > 1 ? <Link className="button button-secondary" href={pageLink(page - 1)}><ArrowLeft size={16} /> Previous</Link> : <span />}
            <span>Page {page} of {lastPage}</span>
            {page < lastPage ? <Link className="button button-secondary" href={pageLink(page + 1)}>Next <ArrowRight size={16} /></Link> : <span />}
          </nav>}
        </section>
      </div>
    </>
  );
}
