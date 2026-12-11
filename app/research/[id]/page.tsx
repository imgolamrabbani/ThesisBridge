import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Bookmark, Database, FileText, Globe, Link2 } from "lucide-react";
import { MatchList } from "@/components/matches";
import { BookmarkControl, CitationCopy } from "@/components/record-actions";
import { RecordLabel } from "@/components/research-card";
import { hasSupabase } from "@/lib/config";
import { doiLink, formatCitation, getPaper, type Match, uuidPattern, validExternalUrl } from "@/lib/research";
import { createClient } from "@/lib/supabase/server";

export default async function ResearchDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!hasSupabase || !uuidPattern.test(id)) notFound();

  const supabase = await createClient();
  const [{ paper, error }, auth] = await Promise.all([getPaper(supabase, id), supabase.auth.getClaims()]);
  if (error) throw new Error("Research record lookup failed.");
  if (!paper) notFound();

  const user = auth.data?.claims.sub;
  const [related, bookmark] = await Promise.all([
    paper.status === "approved" ? supabase.rpc("similar_research", { p_idea: [paper.title, ...paper.keywords].join(" ").slice(0, 600), p_limit: 3, p_exclude_id: id }) : null,
    user && paper.status === "approved" ? supabase.from("bookmarks").select("paper_id").eq("user_id", user).eq("paper_id", id).maybeSingle() : null,
  ]);

  const matches = (related?.data ?? []) as Match[];
  const citation = formatCitation(paper);
  const pdf = paper.pdf_path ? `/research/${id}/files/pdf` : validExternalUrl(paper.pdf_url);
  const dataset = paper.dataset_path ? `/research/${id}/files/dataset` : validExternalUrl(paper.dataset_url);
  const resources = [
    { href: pdf, label: "Thesis PDF", icon: FileText },
    { href: dataset, label: "Dataset", icon: Database },
    { href: validExternalUrl(paper.source_url), label: "Original publication", icon: Globe },
    { href: doiLink(paper.doi), label: "DOI record", icon: Link2 },
  ].filter((resource) => resource.href);

  const facts = [
    ["Department", paper.department_name], ["Institution", paper.university],
    ["Supervisor", paper.supervisor], ["Research domain", paper.category_name],
    ["Publication year", paper.publication_year], ["Record status", paper.status],
    ...(paper.doi ? [["DOI", paper.doi]] : []),
  ].filter(([, value]) => value);

  return (
    <>
      <section className="page-intro record-intro"><div className="shell">
        <Link href="/research" className="text-link"><ArrowLeft size={16} /> All research</Link>
        <div className="record-badges">{paper.category_name && <span className="pill">{paper.category_name}</span>}<RecordLabel status={paper.verification_status} /></div>
        <h1>{paper.title}</h1>
        <p>{[paper.authors.join(", "), paper.publication_year].filter(Boolean).join(" · ")}</p>
        <div className="record-actions">
          {paper.status === "approved" && (user ? <BookmarkControl id={id} saved={Boolean(bookmark?.data)} /> : <Link className="button button-secondary" href={`/login?next=${encodeURIComponent(`/research/${id}`)}`}><Bookmark size={17} /> Sign in to bookmark</Link>)}
          <CitationCopy citation={citation} />
        </div>
      </div></section>
      <div className="shell content-section detail-layout">
        <div className="detail-content">
          <section><h2>Abstract</h2><p className="long-text">{paper.abstract}</p></section>
          {paper.keywords.length > 0 && <section><h2>Keywords</h2><ul className="tag-list">{paper.keywords.map((keyword) => <li key={keyword}><Link href={`/research?q=${encodeURIComponent(keyword)}`}>{keyword}</Link></li>)}</ul></section>}
          <section><h2>Citation</h2><p className="citation">{citation}</p></section>
          {matches.length > 0 && <section><h2>Related research</h2><MatchList matches={matches} /></section>}
        </div>
        <aside className="detail-sidebar">
          <div className="panel"><h2>Record information</h2><dl className="facts">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd className={label === "Record status" ? "capitalize" : undefined}>{value}</dd></div>)}</dl></div>
          {resources.length > 0 && <div className="panel"><h2>Available resources</h2><ul className="resource-list">
            {resources.map(({ href, label, icon: Icon }) => <li key={label}><a href={href!} target="_blank" rel="noopener noreferrer"><Icon size={16} /> {label} <ArrowUpRight size={15} /></a></li>)}
          </ul></div>}
        </aside>
      </div>
    </>
  );
}
