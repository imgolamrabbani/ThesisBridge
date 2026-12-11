export const siteName = process.env.NEXT_PUBLIC_SITE_NAME?.trim() || "ResearchHub";
export const universityName = process.env.NEXT_PUBLIC_UNIVERSITY_NAME?.trim() || "Rajshahi University of Engineering & Technology";

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
export const hasSupabase = Boolean(supabaseUrl && supabaseKey);
