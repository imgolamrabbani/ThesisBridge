import { NextResponse } from "next/server";
import { hasSupabase } from "@/lib/config";
import { uuidPattern } from "@/lib/research";
import { createClient } from "@/lib/supabase/server";

const headers = { "Cache-Control": "private, no-store" };

export async function GET(_request: Request, { params }: { params: Promise<{ id: string; kind: string }> }) {
  const { id, kind } = await params;
  const unavailable = () => new Response("This file is unavailable.", { status: 404, headers });
  if (!hasSupabase || !uuidPattern.test(id) || !["pdf", "dataset"].includes(kind)) return unavailable();

  const supabase = await createClient();
  const { data } = await supabase.from("research_papers").select("pdf_path,dataset_path").eq("id", id).maybeSingle();
  const path = kind === "pdf" ? data?.pdf_path : data?.dataset_path;
  if (!path) return unavailable();

  const { data: signed, error } = await supabase.storage.from("research-files").createSignedUrl(path, 60, { download: true });
  if (error || !signed?.signedUrl) return unavailable();
  return NextResponse.redirect(signed.signedUrl, { status: 307, headers });
}
