import Link from "next/link";
import { ArrowUpRight, Database, FileText } from "lucide-react";
import { type Paper, validExternalUrl } from "@/lib/research";

export function RecordLabel({ status }: { status: Paper["verification_status"] }) {
  if (status === "synthetic") return <span className="pill demo-pill">Demonstration record</span>;
  if (status === "verified") return <span className="pill verified-pill">Source verified</span>;
  return null;
}

export function ResearchCard({ paper, compact = false }: { paper: Paper; compact?: boolean }) {
  const hasPdf = Boolean(paper.pdf_path || validExternalUrl(paper.pdf_url));
  const hasDataset = Boolean(paper.dataset_path || validExternalUrl(paper.dataset_url));

  return (
    <article className="research-card">
      <div className="card-type">
        <span className="card-icon"><FileText size={19} strokeWidth={1.65} /></span>
        {paper.category_name && <span className="card-domain">{paper.category_name}</span>}
        <span className="card-year">{paper.publication_year}</span>
      </div>
      <div className="record-badges">
        <RecordLabel status={paper.verification_status} />
        {paper.status !== "approved" && <span className="pill capitalize">{paper.status}</span>}
      </div>
      <h3><Link href={`/research/${paper.id}`}>{paper.title} <ArrowUpRight size={17} /></Link></h3>
      <p className="card-meta">{[paper.authors.join(", "), paper.department_name].filter(Boolean).join(" · ")}</p>
      <p className="card-abstract">{paper.abstract}</p>
      {paper.keywords.length > 0 && <ul className="tag-list" aria-label="Keywords">{paper.keywords.slice(0, compact ? 2 : 4).map((keyword) => <li key={keyword}>{keyword}</li>)}</ul>}
      {(hasPdf || hasDataset) && <div className="card-resources">
        {hasPdf && <span><FileText size={14} /> PDF</span>}
        {hasDataset && <span><Database size={14} /> Dataset</span>}
      </div>}
    </article>
  );
}
