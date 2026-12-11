import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight, BookOpen, Building2, Compass, Database, Search, ShieldCheck } from "lucide-react";
import { PageState } from "@/components/page-state";
import { ResearchCard } from "@/components/research-card";
import { hasSupabase, universityName } from "@/lib/config";
import { type ArchiveStats, type Taxonomy, flattenPaper, listTaxonomy } from "@/lib/research";
import { createClient } from "@/lib/supabase/server";

type Domain = Taxonomy & { paper_count?: number };

async function loadHome() {
  if (!hasSupabase) return null;
  const supabase = await createClient();
  const [archive, papers, featured, taxonomy, popular] = await Promise.all([
    supabase.rpc("archive_stats"),
    supabase.from("research_papers").select("*, departments(name), research_categories(name)")
      .eq("status", "approved").order("published_at", { ascending: false, nullsFirst: false }).order("id").limit(5),
    supabase.from("research_papers").select("*, departments(name), research_categories(name)")
      .eq("status", "approved").eq("featured", true).order("published_at", { ascending: false, nullsFirst: false }).order("id").limit(3),
    listTaxonomy(supabase),
    supabase.rpc("popular_categories", { p_limit: 6 }),
  ]);
  return {
    stats: ((archive.data as ArchiveStats[] | null)?.[0]) ?? null,
    papers: (papers.data ?? []).map(flattenPaper),
    featured: (featured.data ?? []).map(flattenPaper),
    departments: taxonomy.departments,
    domains: ((popular.data ?? taxonomy.categories) as Domain[]).slice(0, 6),
    error: papers.error,
  };
}

const statItems = [
  { key: "approved_count", title: "Published records", icon: BookOpen },
  { key: "department_count", title: "Departments represented", icon: Building2 },
  { key: "dataset_count", title: "Records with datasets", icon: Database },
  { key: "source_verified_count", title: "Verified sources", icon: ShieldCheck },
] as const;

export default async function HomePage() {
  const data = await loadHome();
  const featured = data?.featured ?? [];
  const latest = data?.papers.slice(0, 5) ?? [];
  const featuredPapers = featured.length ? featured : latest.slice(0, 3);
  const stats = data?.stats;

  return (
    <>
      <section className="hero-band">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow">{universityName || "The university research repository"}</p>
            <h1>Research worth<br className="hero-break" /> <em>building on.</em></h1>
            <p className="hero-lede">Find previous theses, see how others approached your topic, and share your own research.</p>
            <form action="/research" method="get" role="search" className="hero-search">
              <Search size={22} strokeWidth={1.7} />
              <label className="sr-only" htmlFor="home-search">Search research</label>
              <input id="home-search" name="q" type="search" placeholder="Title, author, or keyword" maxLength={160} />
              <button className="button button-primary" type="submit">Search <ArrowRight size={16} /></button>
            </form>
            <div className="hero-suggestions">
              <span>Try</span> <Link href="/research?q=campus">Campus studies</Link><Link href="/research?q=archives">Digital archives</Link><Link href="/research?q=accessibility">Accessibility</Link>
            </div>
          </div>
          <div className="hero-visual">
            <Image src="/library.webp" alt="" fill sizes="(max-width: 760px) 100vw, 43vw" preload />
            <Link className="hero-image-link" href="/research">Browse the archive <ArrowDownRight size={17} /></Link>
          </div>
        </div>
      </section>

      {stats && <section className="stats-band" aria-label="Repository statistics">
        <div className="shell stats-grid">
          {statItems.map(({ key, title, icon: Icon }) => (
            <div className="stat" key={key}>
              <Icon size={20} strokeWidth={1.6} />
              <dl><dt>{title}</dt><dd>{Number(stats[key]).toLocaleString("en")}</dd></dl>
            </div>
          ))}
        </div>
      </section>}

      <section className="shell content-section" aria-labelledby="featured-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">From the archive</p>
            <h2 id="featured-title">{featured.length ? "Featured research" : "Explore the repository"}</h2>
          </div>
          <Link href="/research" className="text-link">All research <ArrowUpRight size={16} /></Link>
        </div>
        {featuredPapers.length > 0 ? (
          <div className="research-grid">{featuredPapers.map((paper) => <ResearchCard paper={paper} compact key={paper.id} />)}</div>
        ) : (
          <PageState problem={!data || Boolean(data.error)} title={!data || data.error ? "The archive is unavailable" : "The archive is ready for its first record"} message={!data || data.error ? "Research records could not be loaded. Please try again shortly." : "Approved submissions will appear here."} />
        )}
      </section>

      <section className="shell explorer-banner" aria-labelledby="explorer-title">
        <div className="explorer-mark"><Compass size={38} strokeWidth={1.25} /></div>
        <div>
          <h2 id="explorer-title">What could your thesis be about?</h2>
          <p>Enter an idea to find related research and see which keywords overlap.</p>
        </div>
        <Link className="button button-primary" href="/explorer">Try Topic Explorer <ArrowUpRight size={16} /></Link>
      </section>

      {latest.length > 0 && (
        <section className="shell content-section archive-directory">
          <div>
            <h2>Recently published</h2>
            <ul className="recent-list">{latest.map((paper) => <li key={paper.id}><Link href={`/research/${paper.id}`}><span>{paper.title}</span><ArrowUpRight size={16} /></Link><small>{paper.category_name} · {paper.publication_year}</small></li>)}</ul>
          </div>
          {data && <div className="browse-groups">
            {data.domains.length > 0 && <div>
              <h2>{data.domains[0].paper_count === undefined ? "Research domains" : "Popular research domains"}</h2>
              <ul className="directory-list">{data.domains.map((domain) => <li key={domain.id}><Link href={`/research?category=${domain.slug}`}>{domain.name}{domain.paper_count !== undefined && <span>{domain.paper_count}</span>}</Link></li>)}</ul>
            </div>}
            {data.departments.length > 0 && <div>
              <h2>Browse by department</h2>
              <ul className="directory-list">{data.departments.map((department) => <li key={department.id}><Link href={`/research?department=${department.slug}`}>{department.name}</Link></li>)}</ul>
            </div>}
          </div>}
        </section>
      )}

      <section className="submission-band">
        <div className="shell submission-inner">
          <div><h2>Make your research discoverable.</h2><p>Contribute your thesis or research project to the archive.</p></div>
          <Link className="button button-secondary" href="/submit">Start a submission <ArrowUpRight size={16} /></Link>
        </div>
      </section>
    </>
  );
}
