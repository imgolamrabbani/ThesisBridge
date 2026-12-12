import Link from "next/link";
import { ArrowUpRight, Bookmark, FileText, Heart, LayoutDashboard, LogOut, Plus, ShieldCheck, UserRound } from "lucide-react";
import { deleteSubmission, removeSaved } from "./actions";
import { signOut } from "../auth/actions";
import { ProfileForm, SmallAction } from "@/components/account/actions";
import { SubmissionStatusPill, accountDate } from "@/components/account/status";
import { requireAccount } from "@/lib/account-server";
import { submissionStatuses, submissionStatusLabels, type SubmissionStatus } from "@/lib/account";

export const metadata = { title: "My workspace" };

const notices: Record<string, string> = {
  draft: "Your draft was saved.",
  submitted: "Your research was submitted for review.",
  password: "Your password was updated.",
  "signout-error": "You couldn’t be signed out. Try signing out again.",
};

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ status?: string; notice?: string }> }) {
  const [{ status, notice }, { supabase, user }] = await Promise.all([searchParams, requireAccount()]);
  const filter = submissionStatuses.find((item) => item === status);
  const paperQuery = supabase
    .from("research_papers")
    .select("id,title,status,updated_at,publication_year", { count: "exact" })
    .eq("owner_id", user.id)
    .order("updated_at", { ascending: false });
  const [profile, papers, bookmarks, departments, ...counts] = await Promise.all([
    supabase.from("profiles").select("display_name,department_id,role").eq("id", user.id).maybeSingle(),
    (filter ? paperQuery.eq("status", filter) : paperQuery).limit(100),
    supabase.from("bookmarks").select("paper_id,list_type,research_papers!inner(id,title,publication_year)").eq("user_id", user.id).order("created_at", { ascending: false }).limit(200),
    supabase.from("departments").select("id,name,slug").order("name"),
    ...submissionStatuses.map((item) => supabase
      .from("research_papers")
      .select("id", { count: "exact", head: true })
      .eq("owner_id", user.id)
      .eq("status", item)),
  ]);

  const rejectedIds = (papers.data ?? []).filter((paper) => paper.status === "rejected").map((paper) => paper.id);
  const reviews = rejectedIds.length ? await supabase
    .from("submission_reviews")
    .select("paper_id,feedback")
    .in("paper_id", rejectedIds)
    .eq("status", "rejected")
    .order("created_at", { ascending: false }) : null;
  const feedback = new Map<string, string | null>();
  for (const review of reviews?.data ?? []) {
    if (!feedback.has(review.paper_id)) feedback.set(review.paper_id, review.feedback);
  }
  const message = typeof notice === "string" && Object.hasOwn(notices, notice) ? notices[notice] : undefined;
  const savedRows = bookmarks.data ?? [];
  const favorites = savedRows.filter((row) => row.list_type === "favorite");
  const readLater = savedRows.filter((row) => row.list_type === "read_later");

  return (
    <div className="shell account-workspace">
      <header className="account-heading">
        <div>
          <p className="eyebrow"><LayoutDashboard size={15} aria-hidden="true" /> Your account</p>
          <h1>My workspace</h1>
          <p className="account-intro">Manage your research submissions and saved records.</p>
        </div>
        <div className="account-buttons">
          {profile.data?.role === "admin" && <Link href="/admin" className="button button-secondary"><ShieldCheck size={17} aria-hidden="true" /> Admin dashboard</Link>}
          <Link href="/submit" className="button button-primary"><Plus size={18} aria-hidden="true" /> New submission</Link>
        </div>
      </header>

      {message && <p className={notice === "signout-error" ? "account-alert" : "account-alert account-success"} role="status">{message}</p>}

      <nav className="account-stat-grid" aria-label="Submission status filters">
        {submissionStatuses.map((item, index) => (
          <Link href={`/dashboard?status=${item}#submissions`} className="panel account-stat" key={item} aria-current={filter === item ? "page" : undefined}>
            <SubmissionStatusPill status={item} />
            <strong>{counts[index].error ? "—" : counts[index].count ?? 0}</strong>
          </Link>
        ))}
      </nav>

      <div className="account-work-grid">
        <div className="account-lane">
          <section className="panel account-section" id="submissions">
            <div className="account-section-head">
              <h2><FileText aria-hidden="true" size={20} /> {filter ? submissionStatusLabels[filter] : "My submissions"}</h2>
              {filter && <Link href="/dashboard#submissions" className="account-back">Show all</Link>}
            </div>
            {papers.error ? <p className="account-alert" role="alert">Your submissions could not be loaded. Refresh to try again.</p>
              : !papers.data?.length ? (
                <div className="account-empty">
                  <FileText size={26} aria-hidden="true" />
                  <p>{filter ? "You have no submissions with this status." : "Your submissions will appear here after you create one."}</p>
                  {!filter && <Link href="/submit" className="button button-secondary">Create a submission</Link>}
                </div>
              ) : (
                <ul className="account-list">
                  {papers.data.map((paper) => {
                    const status = paper.status as SubmissionStatus;
                    const editable = status === "draft" || status === "rejected";
                    return (
                      <li className="account-record" key={paper.id}>
                        <div>
                          <h3><Link href={`/research/${paper.id}`}>{paper.title}</Link></h3>
                          <p className="account-meta">{paper.publication_year} · Updated {accountDate(paper.updated_at)}</p>
                          {feedback.get(paper.id) && <p className="account-feedback"><strong>Reviewer feedback</strong><br />{feedback.get(paper.id)}</p>}
                        </div>
                        <div className="account-record-actions">
                          <SubmissionStatusPill status={status} />
                          {editable && (
                            <>
                              <Link className="account-back" href={`/submit/${paper.id}`}>Edit</Link>
                              <SmallAction
                                action={deleteSubmission.bind(null, paper.id, paper.updated_at)}
                                className="account-text-button account-danger"
                                confirmation="Delete this submission and its uploaded files? This can’t be undone."
                              >Delete</SmallAction>
                            </>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            {papers.count !== null && papers.count > 100 && <p className="account-help">Showing the 100 most recently updated submissions. Select a status to narrow the list.</p>}
          </section>

          <section className="panel account-section" id="favorites">
            <div className="account-section-head">
              <h2><Heart aria-hidden="true" size={20} /> Favorite papers</h2>
              <Link href="/research" className="account-back">Browse research <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </div>
            {bookmarks.error ? <p className="account-alert" role="alert">Favorite papers could not be loaded. Refresh to try again.</p>
              : !favorites.length ? <div className="account-empty"><Heart size={26} aria-hidden="true" /><p>Mark a paper as a favorite while browsing the repository to find it here.</p></div>
              : <ul className="account-list">
                {favorites.map((bookmark) => {
                  const paper = Array.isArray(bookmark.research_papers)
                    ? bookmark.research_papers[0]
                    : bookmark.research_papers as { id: string; title: string; publication_year: number } | null;
                  if (!paper) return null;
                  return <li className="account-record" key={`favorite-${bookmark.paper_id}`}>
                    <div>
                      <h3><Link href={`/research/${paper.id}`}>{paper.title}</Link></h3>
                      <p className="account-meta">{paper.publication_year}</p>
                    </div>
                    <SmallAction action={removeSaved.bind(null, bookmark.paper_id, "favorite")}>Remove favorite</SmallAction>
                  </li>;
                })}
              </ul>}
          </section>

          <section className="panel account-section" id="read-later">
            <div className="account-section-head">
              <h2><Bookmark aria-hidden="true" size={20} /> Read later</h2>
              <Link href="/research" className="account-back">Browse research <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </div>
            {bookmarks.error ? <p className="account-alert" role="alert">Your reading list could not be loaded. Refresh to try again.</p>
              : !readLater.length ? <div className="account-empty"><Bookmark size={26} aria-hidden="true" /><p>Save papers to your reading list while browsing the repository to read them later.</p></div>
              : <ul className="account-list">
                {readLater.map((bookmark) => {
                  const paper = Array.isArray(bookmark.research_papers)
                    ? bookmark.research_papers[0]
                    : bookmark.research_papers as { id: string; title: string; publication_year: number } | null;
                  if (!paper) return null;
                  return <li className="account-record" key={`read-later-${bookmark.paper_id}`}>
                    <div>
                      <h3><Link href={`/research/${paper.id}`}>{paper.title}</Link></h3>
                      <p className="account-meta">{paper.publication_year}</p>
                    </div>
                    <SmallAction action={removeSaved.bind(null, bookmark.paper_id, "read_later")}>Remove from list</SmallAction>
                  </li>;
                })}
              </ul>}
          </section>
        </div>

        <aside className="panel account-section account-profile">
          <div className="account-section-head"><h2><UserRound size={20} aria-hidden="true" /> Profile</h2></div>
          {profile.error || !profile.data || departments.error ? <p className="account-alert" role="alert">Your profile is unavailable. Refresh to try again.</p> : (
            <ProfileForm
              displayName={profile.data.display_name}
              departmentId={profile.data.department_id}
              departments={departments.data ?? []}
              email={user.email ?? ""}
            />
          )}
          <form action={signOut} className="account-signout">
            <button className="account-text-button" type="submit"><LogOut size={17} aria-hidden="true" /> Sign out</button>
          </form>
        </aside>
      </div>
    </div>
  );
}
