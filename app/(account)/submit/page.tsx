import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SubmissionForm } from "@/components/account/submission-form";
import { universityName } from "@/lib/config";
import { requireAccount } from "@/lib/account-server";
import { listTaxonomy } from "@/lib/research";

export const metadata = { title: "New submission" };

export default async function NewSubmissionPage() {
  const { supabase, user } = await requireAccount("/submit");
  const [{ departments, categories, error }, profile] = await Promise.all([
    listTaxonomy(supabase),
    supabase.from("profiles").select("display_name,department_id").eq("id", user.id).maybeSingle(),
  ]);

  return <div className="shell account-workspace account-narrow">
    <Link href="/dashboard" className="account-back"><ArrowLeft aria-hidden="true" size={16} /> My workspace</Link>
    <header className="account-heading">
      <div><p className="eyebrow">Contribute research</p><h1>New submission</h1>
        <p className="account-intro">Add your research details, then save a private draft or send it to a reviewer.</p>
      </div>
    </header>
    {error || !departments.length || !categories.length ? <p role="alert" className="account-alert">Submission categories are unavailable. Try again or contact the repository administrator.</p> :
      <SubmissionForm ownerId={user.id} departments={departments} categories={categories}
        departmentId={profile.data?.department_id} institution={universityName} authorName={profile.data?.display_name ?? ""} />}
  </div>;
}
