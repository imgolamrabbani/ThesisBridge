import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireAccount(next = "/dashboard") {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return { supabase, user };
}

export async function requireAdmin(next = "/admin") {
  const account = await requireAccount(next);
  const { data: profile } = await account.supabase
    .from("profiles")
    .select("role")
    .eq("id", account.user.id)
    .maybeSingle();

  if (profile?.role !== "admin") redirect("/dashboard");
  return account;
}

export async function readTaxonomies(supabase: Awaited<ReturnType<typeof createClient>>) {
  const [departments, categories] = await Promise.all([
    supabase.from("departments").select("id,name,slug").order("name"),
    supabase.from("research_categories").select("id,name,slug").order("name"),
  ]);

  return {
    departments: departments.data ?? [],
    categories: categories.data ?? [],
    error: departments.error || categories.error,
  };
}
