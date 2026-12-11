import Link from "next/link";
import { ArrowLeft, ArrowRight, ClipboardCheck, ShieldCheck } from "lucide-react";
import { TaxonomyManager } from "@/components/account/admin-forms";
import { SubmissionStatusPill, accountDate } from "@/components/account/status";
import { requireAdmin } from "@/lib/account-server";
import { listTaxonomy } from "@/lib/research";
import { submissionStatusLabels, type SubmissionStatus } from "@/lib/account";

export const metadata = { title: "Administration" };

const reviewStatuses = ["pending", "approved", "rejected"] as const;
const pageSize = 24;

export default async function AdminPage({ searchParams }: {
  searchParams: Promise<{ status?: string; notice?: string; page?: string }>;
}) {
  const [{ status, notice, page }, { supabase }] = await Promise.all([searchParams, requireAdmin()]);
  const filter = reviewStatuses.find((item) => item === status) ?? "pending";
  const pageNumber = /^\d+$/.test(page ?? "") ? Math.max(1, Math.min(1000, Number(page))) : 1;
  const offset = (pageNumber - 1) * pageSize;

  const [records, taxonomies, ...counts] = await Promise.all([
    supabase.from("research_papers").select("id,title,authors,publication_year,updated_at,status", { count: "exact" })
      .eq("status", filter).order("updated_at", { ascending: filter === "pending" }).range(offset, offset + pageSize - 1),
    listTaxonomy(supabase),
    ...reviewStatuses.map((item) => supabase.from("research_papers").select("id", { count: "exact", head: true }).eq("status", item)),
  ]);
  const pages = Math.max(1, Math.ceil((records.count ?? 0) / pageSize));

  return (
    <div className="shell account-workspace">
      <Link href="/dashboard" className="account-back"><ArrowLeft size={16} aria-hidden="true" /> My workspace</Link>
      <header className="account-heading">
        <div><p className="eyebrow"><ShieldCheck size={15} aria-hidden="true" /> Repository administration</p>
          <h1>Review dashboard</h1>
          <p className="account-intro">Review submissions and manage the repository’s departments and research domains.</p>
        </div>
      </header>

      {(notice === "approved" || notice === "rejected") && <p role="status" className="account-alert account-success">
        {notice === "approved" ? "The submission was approved and is now public." : "The submission was rejected and the feedback is visible to the submitter."}
      </p>}

      <nav className="account-stat-grid account-stat-three" aria-label="Review status filters">
        {reviewStatuses.map((item, index) => (
          <Link href={`/admin?status=${item}#review-list`} key={item} className="panel account-stat" aria-current={filter === item ? "page" : undefined}>
            <SubmissionStatusPill status={item} />
            <strong>{counts[index].error ? "—" : counts[index].count ?? 0}</strong>
          </Link>
        ))}
      </nav>

      <div className="account-work-grid">
        <section id="review-list" className="panel account-section">
          <div className="account-section-head"><h2><ClipboardCheck size={20} aria-hidden="true" /> {submissionStatusLabels[filter]} submissions</h2></div>
          {records.error ? <p className="account-alert" role="alert">The review list could not be loaded. Refresh to try again.</p>
            : !records.data?.length ? <div className="account-empty">
              <ClipboardCheck size={26} aria-hidden="true" /><p>No submissions to show on this page.</p>
            </div> : <ul className="account-list">
              {records.data.map((paper) => <li className="account-record" key={paper.id}>
                <div>
                  <h3><Link href={`/admin/${paper.id}`}>{paper.title}</Link></h3>
                  <p className="account-meta">{paper.authors.join(", ")} · {paper.publication_year}</p>
                  <p className="account-meta">Updated {accountDate(paper.updated_at)}</p>
                </div>
                <div className="account-record-actions">
                  <SubmissionStatusPill status={paper.status as SubmissionStatus} />
                  <Link className="account-back" href={`/admin/${paper.id}`}>{filter === "pending" ? "Review" : "View"} <ArrowRight size={16} aria-hidden="true" /></Link>
                </div>
              </li>)}
            </ul>}
          {(pages > 1 || pageNumber > 1) && <nav className="account-pagination" aria-label="Review list pagination">
            {pageNumber > 1 && <Link href={`/admin?status=${filter}&page=${pageNumber - 1}#review-list`}>Previous</Link>}
            <span>Page {pageNumber} of {pages}</span>
            {pageNumber < pages && <Link href={`/admin?status=${filter}&page=${pageNumber + 1}#review-list`}>Next</Link>}
          </nav>}
        </section>

        <aside className="account-lane">
          {taxonomies.error ? <p className="account-alert" role="alert">Departments and research domains could not be loaded.</p> : <>
            <TaxonomyManager table="departments" title="Departments" entries={taxonomies.departments} />
            <TaxonomyManager table="research_categories" title="Research domains" entries={taxonomies.categories} />
          </>}
        </aside>
      </div>
    </div>
  );
}
