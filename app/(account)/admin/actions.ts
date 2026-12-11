"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isUuid } from "@/lib/account";
import { requireAdmin } from "@/lib/account-server";

type ActionState = { error?: string; message?: string };
type TaxonomyTable = "departments" | "research_categories";

export async function reviewSubmission(paperId: string, _state: ActionState, form: FormData): Promise<ActionState> {
  if (!isUuid(paperId)) return { error: "This submission is unavailable." };

  const status = form.get("decision");
  const feedback = String(form.get("feedback") ?? "").trim();
  if (status !== "approved" && status !== "rejected") return { error: "Choose an approval or rejection decision." };
  if (status === "rejected" && feedback.length < 5) return { error: "Add a brief explanation so the submitter knows what to address." };
  if (feedback.length > 2000) return { error: "Reviewer feedback must be at most 2,000 characters." };

  const { supabase } = await requireAdmin(`/admin/${paperId}`);
  const { error } = await supabase.rpc("review_submission", {
    p_paper_id: paperId,
    p_status: status,
    p_feedback: feedback || null,
  });
  if (error) return { error: "The decision could not be saved. The submission may have been reviewed already. Refresh to check its status." };

  revalidatePath("/");
  revalidatePath("/research");
  revalidatePath(`/research/${paperId}`);
  revalidatePath("/dashboard");
  revalidatePath("/admin");
  revalidatePath(`/admin/${paperId}`);
  redirect(`/admin?notice=${status}`);
}

function validTaxonomy(table: TaxonomyTable) {
  return table === "departments" || table === "research_categories";
}

export async function saveTaxonomy(table: TaxonomyTable, id: string | null, _state: ActionState, form: FormData): Promise<ActionState> {
  if (!validTaxonomy(table) || (id && !isUuid(id))) return { error: "This category is unavailable." };

  const name = String(form.get("name") ?? "").trim();
  if (name.length < 2 || name.length > 120) return { error: "Enter a name between 2 and 120 characters." };

  const slug = String(form.get("slug") ?? "").trim().toLowerCase();
  if (!id && (!slug || slug.length > 120 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))) {
    return { error: "Enter a URL label with letters, numbers, and single hyphens." };
  }

  const { supabase } = await requireAdmin();
  const query = id ? supabase.from(table).update({ name }).eq("id", id) : supabase.from(table).insert({ name, slug });
  const { data, error } = await query.select("id").maybeSingle();
  if (error?.code === "23505") return { error: "That name or URL label is already in use." };
  if (error || !data) return { error: "The change could not be saved. Refresh and try again." };

  revalidatePath("/", "layout");
  revalidatePath("/admin");
  return { message: id ? "Name updated." : "Entry added." };
}

export async function deleteTaxonomy(table: TaxonomyTable, id: string): Promise<ActionState> {
  if (!validTaxonomy(table) || !isUuid(id)) return { error: "This category is unavailable." };
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from(table).delete().eq("id", id).select("id").maybeSingle();
  if (error?.code === "23503") return { error: "Existing records use this entry. Rename it to update the label." };
  if (error || !data) return { error: "The entry could not be removed. Refresh and try again." };
  revalidatePath("/", "layout");
  revalidatePath("/admin");
  return { message: "Entry removed." };
}
