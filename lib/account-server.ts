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

export function authRedirect(destination: string) {
  return new Response(null, {
    status: 303,
    headers: { Location: destination, "Cache-Control": "private, no-store" },
  });
}
