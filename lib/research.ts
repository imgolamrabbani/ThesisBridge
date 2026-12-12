import type { SupabaseClient } from "@supabase/supabase-js";

export const METADATA_ONLY_ABSTRACT = "An abstract was not available in the cited source. See the source for the published metadata.";

export type Status = "draft" | "pending" | "approved" | "rejected";
export type Verification = "submitted" | "verified" | "synthetic";
export type BookmarkListType = "favorite" | "read_later";

export type Paper = {
  id: string;
  owner_id: string | null;
  title: string;
  authors: string[];
  supervisor: string | null;
  university: string | null;
  publication_year: number;
  abstract: string;
  keywords: string[];
  status: Status;
  verification_status: Verification;
  doi: string | null;
  source_url: string | null;
  pdf_url: string | null;
  dataset_url: string | null;
  pdf_path: string | null;
  dataset_path: string | null;
  featured: boolean;
  published_at: string | null;
  department_name: string | null;
  category_name: string | null;
};

export type Taxonomy = {
  id: string;
  name: string;
  slug: string;
};

export type Match = {
  paper_id: string;
  title: string;
  publication_year: number;
  category_name: string | null;
  score: number;
  matching_keywords: string[];
  verification_status: Verification;
};

export type ArchiveStats = {
  approved_count: number;
  source_verified_count: number;
  department_count: number;
  dataset_count: number;
};

export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function validExternalUrl(value: string | null | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return null;
    return url.href;
  } catch {
    return null;
  }
}

export async function listTaxonomy(supabase: SupabaseClient) {
  const [departments, categories] = await Promise.all([
    supabase.from("departments").select("id,name,slug").order("name"),
    supabase.from("research_categories").select("id,name,slug").order("name"),
  ]);

  return {
    departments: (departments.data ?? []) as Taxonomy[],
    categories: (categories.data ?? []) as Taxonomy[],
    error: departments.error ?? categories.error,
  };
}

export async function getPaper(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase
    .from("research_papers")
    .select("*, departments(name), research_categories(name)")
    .eq("id", id)
    .maybeSingle();

  if (!data) return { paper: null, error };
  return { paper: flattenPaper(data), error };
}

export function flattenPaper(row: Record<string, unknown>) {
  const { departments, research_categories, ...record } = row;
  return {
    ...record,
    department_name: (departments as { name?: string } | null)?.name ?? null,
    category_name: (research_categories as { name?: string } | null)?.name ?? null,
  } as Paper;
}

export function doiLink(doi: string | null) {
  const value = doi?.trim().replace(/^https?:\/\/doi\.org\//i, "");
  if (!value || !/^10\.\d{4,9}\/\S+$/i.test(value)) return null;
  return `https://doi.org/${value.split("/").map(encodeURIComponent).join("/")}`;
}

export function formatCitation(paper: Paper, publicationUrl = validExternalUrl(paper.source_url)) {
  if (paper.verification_status === "synthetic") {
    return `${paper.title} (${paper.publication_year}). ResearchHub demonstration record.`;
  }

  const authors = paper.authors.join(", ");
  const source = doiLink(paper.doi) ?? publicationUrl;
  return [
    authors ? `${authors}.` : null,
    `(${paper.publication_year}).`,
    `${paper.title}.`,
    paper.university ? `${paper.university}.` : null,
    source,
  ].filter(Boolean).join(" ");
}
