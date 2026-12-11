import Link from "next/link";
import { FileText, Link2, Table2 } from "lucide-react";
import { METADATA_ONLY_ABSTRACT, type Paper, validExternalUrl } from "@/lib/research";

import { RecordLabel } from "@/components/record-label";
import { getPublicationUrl, getRuetMetadata } from "@/lib/ruet-metadata";

export function ResearchRow({ paper }: { paper: Paper }) {
  const metadata = paper.verification_status === "verified" ? getRuetMetadata(paper.id) : undefined;
  const completionDate = metadata?.publication_year === null && metadata.completion_year !== null;
  const href = `/research/${paper.id}`;
  const pdf = paper.pdf_path ? `${href}/files/pdf` : validExternalUrl(paper.pdf_url);
  const dataset = paper.dataset_path ? `${href}/files/dataset` : validExternalUrl(paper.dataset_url);
  const publication = getPublicationUrl(paper, metadata);

  return (
    <article className="research-row">
      <div className="research-row-main">
        <h3><Link href={href}>{paper.title}</Link></h3>
        <p className="row-byline">{[paper.authors.join(", "), paper.department_name].filter(Boolean).join(" · ")}</p>
        {paper.abstract !== METADATA_ONLY_ABSTRACT && <p className="row-abstract">{paper.abstract}</p>}
        <div className="row-context">
          {metadata?.research_type && <span className="row-type">{metadata.research_type}</span>}
          {paper.category_name && <span className="row-domain">{paper.category_name}</span>}
          {paper.keywords.slice(0, 3).map((keyword) => <Link key={keyword} href={`/research?q=${encodeURIComponent(keyword)}`}>{keyword}</Link>)}
        </div>
      </div>
      <div className="research-row-details">
        <span className="row-year">{completionDate ? `Completed ${paper.publication_year}` : paper.publication_year}</span>
        <RecordLabel status={paper.verification_status} />
        {paper.status !== "approved" && <span className="record-label capitalize">{paper.status}</span>}
        {(pdf || dataset || publication) && (
          <div className="row-files">
            {pdf && <a href={pdf} target="_blank" rel="noopener noreferrer"><FileText size={13} aria-hidden="true" /> PDF</a>}
            {dataset && <a href={dataset} target="_blank" rel="noopener noreferrer"><Table2 size={13} aria-hidden="true" /> Dataset</a>}
            {publication && publication !== pdf && <a href={publication} target="_blank" rel="noopener noreferrer"><Link2 size={13} aria-hidden="true" /> Publication</a>}
          </div>
        )}
      </div>
    </article>
  );
}
