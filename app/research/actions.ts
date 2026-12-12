"use server";

import { revalidatePath } from "next/cache";
import { type BookmarkListType, uuidPattern } from "@/lib/research";
import { createClient } from "@/lib/supabase/server";

export type BookmarkState = { saved: boolean; error?: string };

const validListTypes = new Set<BookmarkListType>(["favorite", "read_later"]);

export async function setBookmark(
  id: string,
  shouldSave: boolean,
  listType: BookmarkListType = "favorite",
): Promise<BookmarkState> {
  if (typeof shouldSave !== "boolean" || !uuidPattern.test(id) || !validListTypes.has(listType)) {
    return { saved: false, error: "This record is unavailable." };
  }
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims.sub) return { saved: !shouldSave, error: "Sign in again to save this record." };

  const user = data.claims.sub;
  const result = shouldSave
    ? await supabase
        .from("bookmarks")
        .upsert(
          { paper_id: id, user_id: user, list_type: listType },
          { onConflict: "user_id,paper_id,list_type", ignoreDuplicates: true },
        )
    : await supabase
        .from("bookmarks")
        .delete()
        .eq("paper_id", id)
        .eq("user_id", user)
        .eq("list_type", listType);

  if (result.error) {
    return {
      saved: !shouldSave,
      error: listType === "read_later" ? "Your reading list could not be updated." : "Your favorites could not be updated.",
    };
  }
  revalidatePath(`/research/${id}`);
  revalidatePath("/dashboard");
  return { saved: shouldSave };
}
