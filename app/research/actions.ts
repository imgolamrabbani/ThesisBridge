"use server";

import { revalidatePath } from "next/cache";
import { uuidPattern } from "@/lib/research";
import { createClient } from "@/lib/supabase/server";

export type BookmarkState = { saved: boolean; error?: string };

export async function setBookmark(id: string, shouldSave: boolean): Promise<BookmarkState> {
  if (typeof shouldSave !== "boolean" || !uuidPattern.test(id)) return { saved: false, error: "This record is unavailable." };
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims.sub) return { saved: !shouldSave, error: "Sign in again to save this record." };

  const user = data.claims.sub;
  const result = shouldSave
    ? await supabase.from("bookmarks").upsert({ paper_id: id, user_id: user }, { onConflict: "user_id,paper_id", ignoreDuplicates: true })
    : await supabase.from("bookmarks").delete().eq("paper_id", id).eq("user_id", user);

  if (result.error) return { saved: !shouldSave, error: "The bookmark could not be updated." };
  revalidatePath(`/research/${id}`);
  revalidatePath("/dashboard");
  return { saved: shouldSave };
}
