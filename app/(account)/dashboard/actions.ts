"use server";

import { revalidatePath } from "next/cache";
import { isUuid } from "@/lib/account";
import { requireAccount } from "@/lib/account-server";
import type { BookmarkListType } from "@/lib/research";

type ActionState = { error?: string; message?: string };

export async function updateProfile(_state: ActionState, form: FormData): Promise<ActionState> {
  const name = String(form.get("displayName") ?? "").trim();
  const department = String(form.get("department") ?? "");
  if (name.length < 2 || name.length > 120) return { error: "Enter a name between 2 and 120 characters." };
  if (department && !isUuid(department)) return { error: "Select an available department." };

  const { supabase, user } = await requireAccount();
  const { data, error } = await supabase
    .from("profiles")
    .update({ display_name: name, department_id: department || null })
    .eq("id", user.id)
    .select("id")
    .maybeSingle();

  if (error || !data) return { error: "Your profile could not be saved. Check the department and try again." };

  revalidatePath("/dashboard");
  revalidatePath("/", "layout");
  return { message: "Profile saved." };
}

export async function removeSaved(paperId: string, listType: BookmarkListType = "favorite"): Promise<ActionState> {
  if (!isUuid(paperId) || (listType !== "favorite" && listType !== "read_later")) {
    return { error: "That record is unavailable." };
  }
  const { supabase, user } = await requireAccount();
  const { error } = await supabase
    .from("bookmarks")
    .delete()
    .eq("paper_id", paperId)
    .eq("user_id", user.id)
    .eq("list_type", listType);
  if (error) {
    return {
      error: listType === "read_later"
        ? "This paper could not be removed from your reading list. Try again."
        : "This paper could not be removed from your favorites. Try again.",
    };
  }
  revalidatePath("/dashboard");
  revalidatePath(`/research/${paperId}`);
  return { message: listType === "read_later" ? "Removed from reading list." : "Removed from favorites." };
}

export async function deleteSubmission(paperId: string, updatedAt: string): Promise<ActionState> {
  if (!isUuid(paperId)) return { error: "That submission is unavailable." };
  const { supabase, user } = await requireAccount();
  const { data: detached, error: detachError } = await supabase
    .from("research_papers")
    .update({ pdf_path: null, dataset_path: null, status: "draft" })
    .eq("id", paperId)
    .eq("owner_id", user.id)
    .eq("updated_at", updatedAt)
    .in("status", ["draft", "rejected"])
    .select("updated_at")
    .maybeSingle();

  if (detachError || !detached) {
    revalidatePath("/dashboard");
    return { error: "This submission changed or can no longer be deleted. Refresh and try again." };
  }

  const storage = supabase.storage.from("research-files");
  const folder = `${user.id}/${paperId}`;
  const { data: objects, error: listError } = await storage.list(folder, { limit: 1000 });
  if (listError) {
    revalidatePath("/dashboard");
    return { error: "The file list could not be read. The submission is still available. Try deleting again." };
  }

  if (objects.length) {
    const paths = objects.flatMap((object) => object.id ? [`${folder}/${object.name}`] : []);
    const { error } = await storage.remove(paths);
    if (error) {
      revalidatePath("/dashboard");
      return { error: "One or more files could not be removed. The submission is still available. Try deleting again." };
    }
  }

  const { data: deleted, error: deleteError } = await supabase
    .from("research_papers")
    .delete()
    .eq("id", paperId)
    .eq("owner_id", user.id)
    .eq("updated_at", detached.updated_at)
    .eq("status", "draft")
    .select("id")
    .maybeSingle();

  revalidatePath("/dashboard");
  revalidatePath(`/submit/${paperId}`);
  if (deleteError || !deleted) return { error: "The submission is still available. Refresh and try deleting again." };
  return { message: "Submission deleted." };
}
