import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { SubmissionForm } from "@/components/account/submission-form";
import { SubmissionStatusPill } from "@/components/account/status";
import { isUuid } from "@/lib/account";
import { requireAccount } from "@/lib/account-server";
import { listTaxonomy } from "@/lib/research";
import { editableSubmissionFields, type EditableSubmission } from "@/lib/submission";

export const metadata = { title: "Edit submission" };

export default async function EditSubmissionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const { supabase, user } = await requireAccount(`/submit/${id}`);
  const [taxonomies, { data: paper, error }] = await Promise.all([
    listTaxonomy(supabase),
    supabase.from("research_papers").select(editableSubmissionFields).eq("id", id).eq("owner_id", user.id).maybeSingle(),
  ]);
  if (error) {
    return <div className="shell account-workspace account-narrow"><h1>Edit submission</h1><p className="account-alert" role="alert">The submission could not be loaded. Refresh to try again.</p></div>;
  }
  if (!paper) notFound();
  if (paper.status !== "draft" && paper.status !== "rejected") redirect("/dashboard");

  const review = paper.status === "rejected" ? await supabase.from("submission_reviews")
    .select("feedback").eq("paper_id", id).eq("status", "rejected").order("created_at", { ascending: false }).limit(1).maybeSingle() : null;

  return <div className="shell account-workspace account-narrow">
    <Link href="/dashboard" className="account-back"><ArrowLeft aria-hidden="true" size={16} /> My workspace</Link>
    <header className="account-heading">
      <div><p className="eyebrow">Contribute research</p><h1>Edit submission</h1>
        <p className="account-intro">Update your research details and resources.</p>
      </div>
      <SubmissionStatusPill status={paper.status} />
    </header>
    {review?.data?.feedback && <div className="account-feedback"><strong>Reviewer feedback</strong><p>{review.data.feedback}</p></div>}
    {taxonomies.error ? <p role="alert" className="account-alert">Submission categories could not be loaded. Refresh to try again.</p> :
      <SubmissionForm ownerId={user.id} paper={paper as EditableSubmission}
        departments={taxonomies.departments} categories={taxonomies.categories} institution="" authorName="" />}
  </div>;
}
