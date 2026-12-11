"use server";

import { hasSupabase } from "@/lib/config";
import type { Match } from "@/lib/research";
import { createClient } from "@/lib/supabase/server";

export type ExplorerState = { idea: string; matches: Match[] | null; error?: string };

export async function explore(_previous: ExplorerState, form: FormData): Promise<ExplorerState> {
  const submitted = form.get("idea");
  const idea = typeof submitted === "string" ? submitted.trim().slice(0, 600) : "";

  if (idea.length < 8) return { idea, matches: null, error: "Enter at least eight characters to describe your thesis idea." };
  if (!hasSupabase) return { idea, matches: null, error: "Topic matching is currently unavailable." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("similar_research", { p_idea: idea, p_limit: 8 });

  if (error) return { idea, matches: null, error: "Topic matching could not be completed. Please try again." };
  return { idea, matches: (data ?? []) as Match[] };
}
