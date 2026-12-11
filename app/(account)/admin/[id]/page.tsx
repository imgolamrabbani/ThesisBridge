import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Download } from "lucide-react";
import { ReviewForm } from "@/components/account/admin-forms";
import { SubmissionStatusPill, accountDate } from "@/components/account/status";
import { isUuid, type SubmissionStatus } from "@/lib/account";
import { requireAdmin } from "@/lib/account-server";
import { attachmentName, fileBucket } from "@/lib/submission";

export const metadata = { title: "Review submission" };

function safeUrl(value: string | null | undefined) {
  const url = value ? URL.parse(value) : null;
  return url && ["http:", "https:"].includes(url.protocol) && !url.username && !url.password ? url.href : null;
}

export default async function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const { supabase } = await requireAdmin(`/admin/${id}`);
  const [{ data: paper, error }, { data: reviews, error: historyError }] = await Promise.all([
    supabase.from("research_papers")
      .select("id,title,authors,supervisor,university,publication_year,abstract,keywords,category_id,department_id,status,pdf_path,dataset_path,pdf_url,dataset_url,source_url,doi")
      .eq("id", id).neq("status", "draft").maybeSingle(),
    supabase.from("submission_reviews").select("id,status,feedback,created_at").eq("paper_id", id).order("created_at", { ascending: false }),
  ]);

  if (error) return <div className="shell account-workspace"><h1>Review submission</h1><p className="account-alert" role="alert">This submission could not be loaded. Refresh to try again.</p></div>;
  if (!paper) notFound();

  const storage = supabase.storage.from(fileBucket);
  const [department, category, pdf, dataset] = await Promise.all([
    supabase.from("departments").select("name").eq("id", paper.department_id).maybeSingle(),
    supabase.from("research_categories").select("name").eq("id", paper.category_id).maybeSingle(),
    paper.pdf_path && storage.createSignedUrl(paper.pdf_path, 300, { download: attachmentName(paper.pdf_path) }),
    paper.dataset_path && storage.createSignedUrl(paper.dataset_path, 300, { download: attachmentName(paper.dataset_path) }),
  ]);
  const links = [
    { label: "Download submitted PDF", url: pdf && pdf.data?.signedUrl, download: true },
    { label: "Download submitted dataset", url: dataset && dataset.data?.signedUrl, download: true },
    { label: "External PDF", url: safeUrl(paper.pdf_url) },
    { label: "External dataset", url: safeUrl(paper.dataset_url) },
    { label: "Original source", url: safeUrl(paper.source_url) },
    { label: "DOI", url: paper.doi && safeUrl(`https://doi.org/${paper.doi}`) },
  ].filter((item): item is { label: string; url: string; download?: boolean } => Boolean(item.url));

  return (
    <div className="shell account-workspace">
      <Link href={`/admin?status=${paper.status}`} className="account-back"><ArrowLeft size={16} aria-hidden="true" /> Review dashboard</Link>
      <header className="account-heading">
        <div><p className="eyebrow">Review submission</p><h1>{paper.title}</h1><p className="account-intro">{paper.authors.join(", ")}</p></div>
        <SubmissionStatusPill status={paper.status as SubmissionStatus} />
      </header>

      <div className="account-work-grid">
        <div className="account-lane">
          <article className="panel account-section">
            <div className="account-section-head"><h2>Research details</h2></div>
            <dl className="account-metadata">
              <div><dt>University</dt><dd>{paper.university}</dd></div>
              {department.data && <div><dt>Department</dt><dd>{department.data.name}</dd></div>}
              {category.data && <div><dt>Research domain</dt><dd>{category.data.name}</dd></div>}
              <div><dt>Publication year</dt><dd>{paper.publication_year}</dd></div>
              {paper.supervisor && <div><dt>Supervisor</dt><dd>{paper.supervisor}</dd></div>}
            </dl>
            <h3>Abstract</h3>
            <p className="account-abstract">{paper.abstract}</p>
            <ul aria-label="Keywords" className="account-keywords">
              {paper.keywords.map((keyword: string, index: number) => <li className="pill" key={`${index}${keyword}`}>{keyword}</li>)}
            </ul>
          </article>
          <section className="panel account-section">
            <div className="account-section-head"><h2>Resources</h2></div>
            {((pdf && pdf.error) || (dataset && dataset.error)) && <p role="alert" className="account-alert">An uploaded resource is unavailable. Refresh to retry.</p>}
            {links.length ? <ul className="account-resource-list">
              {links.map((item) => <li key={item.label}><a className="account-back" href={item.url} target="_blank" rel="noopener noreferrer">
                {item.download ? <Download size={17} aria-hidden="true" /> : <ArrowUpRight size={17} aria-hidden="true" />} {item.label}
              </a></li>)}
            </ul> : <p className="account-help">This submission has no attachments or source links.</p>}
          </section>
        </div>

        <aside className="account-lane">
          {paper.status === "pending" && <section className="panel account-section">
            <div className="account-section-head"><h2>Review decision</h2></div>
            <ReviewForm paperId={id} />
          </section>}
          <section className="panel account-section">
            <div className="account-section-head"><h2>Review history</h2></div>
            {historyError ? <p className="account-alert" role="alert">Review history could not be loaded.</p>
              : reviews?.length ? <ul className="account-list">
                {reviews.map((review) => <li key={review.id} className="account-review-item">
                  <SubmissionStatusPill status={review.status as SubmissionStatus} />
                  <p className="account-meta">{accountDate(review.created_at)}</p>
                  {review.feedback && <p className="account-abstract">{review.feedback}</p>}
                </li>)}
              </ul> : <p className="account-help">No decisions have been recorded.</p>}
          </section>
        </aside>
      </div>
    </div>
  );
}
