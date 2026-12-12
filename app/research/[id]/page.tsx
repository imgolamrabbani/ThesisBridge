import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, Bookmark, ChevronRight, Code, Database, FileText, Globe, Link2 } from "lucide-react";
import { MatchList } from "@/components/matches";
import { BookmarkControl, CitationCopy } from "@/components/record-actions";
import { RecordLabel } from "@/components/record-label";
import { hasSupabase } from "@/lib/config";
import { doiLink, formatCitation, getPaper, METADATA_ONLY_ABSTRACT, type Match, uuidPattern, validExternalUrl } from "@/lib/research";
import { getPublicationUrl, getRuetMetadata } from "@/lib/ruet-metadata";
import { createClient } from "@/lib/supabase/server";

export default async function ResearchDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!hasSupabase || !uuidPattern.test(id)) notFound();

  const supabase = await createClient();
  const [{ paper, error }, auth] = await Promise.all([getPaper(supabase, id), supabase.auth.getClaims()]);
  if (error) throw new Error("Research record lookup failed.");
  if (!paper) notFound();

  const user = auth.data?.claims.sub;
  const [related, bookmarks] = await Promise.all([
    paper.status === "approved" ? supabase.rpc("similar_research", { p_idea: [paper.title, ...paper.keywords].join(" ").slice(0, 600), p_limit: 3, p_exclude_id: id }) : null,
    user && paper.status === "approved" ? supabase.from("bookmarks").select("list_type").eq("user_id", user).eq("paper_id", id) : null,
  ]);
  const savedLists = new Set((bookmarks?.data ?? []).map((row) => row.list_type));

  const matches = (related?.data ?? []) as Match[];
  const catalog = paper.verification_status === "verified" ? getRuetMetadata(paper.id) : undefined;
  const publicationYear = catalog ? catalog.publication_year : paper.publication_year;
  const completionYear = catalog?.completion_year;
  const metadataOnly = paper.verification_status === "verified" && paper.abstract === METADATA_ONLY_ABSTRACT;
  const summary = !catalog?.abstract && catalog?.summary === paper.abstract;
  const pdf = paper.pdf_path ? `/research/${id}/files/pdf` : validExternalUrl(paper.pdf_url);
  const dataset = paper.dataset_path ? `/research/${id}/files/dataset` : validExternalUrl(paper.dataset_url);
  const publication = getPublicationUrl(paper, catalog);
  const citation = formatCitation(paper, publication ?? (catalog ? pdf : null));
  const doi = doiLink(paper.doi);
  const evidenceLinks = (catalog?.source_urls ?? []).flatMap((value) => {
    const href = validExternalUrl(value);
    return href && href !== publication && href !== doi && href !== pdf ? [{ href, label: new URL(href).hostname }] : [];
  });
  const resources = [
    { href: publication !== pdf ? publication : null, label: "Open publication", icon: Globe },
    { href: pdf, label: "Read PDF", icon: FileText },
    { href: dataset, label: "Dataset", icon: Database },
    { href: validExternalUrl(catalog?.source_code_url), label: "Source code", icon: Code },
    { href: doi === publication ? null : doi, label: "DOI record", icon: Link2 },
  ].flatMap(({ href, ...resource }) => href ? [{ href, ...resource }] : []);

  const facts = [
    ["Research type", catalog?.research_type],
    ["Department", paper.department_name], ["Institution", paper.university],
    ["Supervisor", paper.supervisor], ["Research domain", paper.category_name],
    ["Academic level", catalog?.academic_level],
    ["Publication year", publicationYear], ["Completion year", completionYear],
    ["Research status", catalog?.completion_status === "Unknown" ? null : catalog?.completion_status],
    ["Record status", paper.status], ["DOI", paper.doi],
  ].filter(([, value]) => value);

  return (
    <div className="shell reading-page record-page">
      <nav aria-label="Breadcrumb" className="reading-breadcrumb">
        <Link href="/research">Repository</Link>
        <ChevronRight size={13} aria-hidden="true" />
        <span aria-current="page">Research record</span>
      </nav>
      <article aria-labelledby="record-title">
        <header className="reading-header record-header">
          <div>
            {paper.category_name ? <p className="record-subject">{[catalog?.research_type, paper.category_name].filter(Boolean).join(" · ")}</p> : null}
            <h1 id="record-title">{paper.title}</h1>
            <div className="record-byline">
              {paper.authors.length > 0 ? <p>{paper.authors.join(", ")}</p> : null}
              {publicationYear ? <span className="record-year">{publicationYear}</span> : null}
              {!publicationYear && completionYear ? <span className="record-year">Completed {completionYear}</span> : null}
              <RecordLabel status={paper.verification_status} />
            </div>
          </div>
          {paper.status === "approved" ? (
            <div className="record-save">
              {user ? (
                <BookmarkControl
                  id={id}
                  favorite={savedLists.has("favorite")}
                  readLater={savedLists.has("read_later")}
                />
              ) : (
                <Link className="button button-secondary" href={`/login?next=${encodeURIComponent(`/research/${id}`)}`}>
                  <Bookmark size={16} aria-hidden="true" /> Sign in to save
                </Link>
              )}
            </div>
          ) : null}
        </header>
        {resources.length > 0 || catalog ? (
          <section className="record-file-bar" aria-labelledby="record-files">
            <h2 id="record-files">Available resources</h2>
            {resources.length > 0 ? <ul>
              {resources.map(({ href, label, icon: Icon }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    <Icon size={16} aria-hidden="true" />
                    <span>{label}</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul> : <p className="muted">No public copy is linked. See the verification sources for the thesis metadata.</p>}
          </section>
        ) : null}
        <div className="publication-layout">
          <div className="publication-text">
            <section className="publication-section" aria-labelledby="record-abstract">
              <h2 id="record-abstract">{summary ? "Editorial summary" : "Abstract"}</h2>
              <p className={metadataOnly ? "publication-abstract muted" : "publication-abstract"}>{paper.abstract}</p>
            </section>
            {paper.keywords.length > 0 ? (
              <section className="publication-section" aria-labelledby="record-keywords">
                <h2 id="record-keywords">Keywords</h2>
                <ul className="publication-keywords">
                  {paper.keywords.map((keyword) => (
                    <li key={keyword}><Link href={`/research?q=${encodeURIComponent(keyword)}`}>{keyword}</Link></li>
                  ))}
                </ul>
              </section>
            ) : null}
            <section className="publication-section" aria-labelledby="record-citation">
              <div className="citation-heading">
                <h2 id="record-citation">Citation</h2>
                <CitationCopy citation={citation} />
              </div>
              <p className="publication-citation">{citation}</p>
            </section>
          </div>
          <aside className="publication-metadata" aria-labelledby="record-information">
            <h2 id="record-information">Record information</h2>
            <dl>
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd className={label === "Record status" ? "capitalize" : undefined}>{value}</dd>
                </div>
              ))}
            </dl>
            {catalog?.affiliation_evidence ? (
              <section className="publication-provenance" aria-labelledby="record-verification">
                <h3 id="record-verification">Source verification</h3>
                <p>{catalog.affiliation_evidence}</p>
                {evidenceLinks.length > 0 ? (
                  <ul>
                    {evidenceLinks.map(({ href, label }) => (
                      <li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{label}<span className="sr-only"> (opens in a new tab)</span></a></li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ) : null}
          </aside>
        </div>
        {matches.length > 0 || related?.error ? (
          <section className="publication-section publication-related" aria-labelledby="record-related">
            <h2 id="record-related">Related research</h2>
            {related?.error ? <p className="muted">Related records could not be loaded.</p> : <MatchList matches={matches} />}
          </section>
        ) : null}
      </article>
    </div>
  );
}
