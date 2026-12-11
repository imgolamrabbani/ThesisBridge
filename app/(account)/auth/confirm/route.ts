import { type NextRequest, NextResponse } from "next/server";
import { accountDestination } from "@/lib/account";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const hash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");

  if (hash && (type === "email" || type === "signup" || type === "recovery")) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ token_hash: hash, type });
    if (!error) {
      const next = type === "recovery" ? "/reset-password" : accountDestination(request.nextUrl.searchParams.get("next"));
      return NextResponse.redirect(new URL(next, request.nextUrl), 303);
    }
  }

  return NextResponse.redirect(new URL("/login?notice=invalid-link", request.nextUrl), 303);
}
