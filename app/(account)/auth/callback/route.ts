import type { NextRequest } from "next/server";
import { accountDestination } from "@/lib/account";
import { authRedirect } from "@/lib/account-server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = accountDestination(request.nextUrl.searchParams.get("next"));
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return authRedirect(next);
  }

  return authRedirect("/login?notice=invalid-link");
}
