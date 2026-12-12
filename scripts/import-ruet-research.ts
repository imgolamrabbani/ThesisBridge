import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { parseArgs } from "node:util";

const types = [
  "Undergraduate Thesis", "Undergraduate Project", "Master's Thesis", "PhD Dissertation",
  "Journal Article", "Conference Paper", "Research Project", "Dataset", "Preprint",
] as const;
const institution = "Rajshahi University of Engineering & Technology";
const missingAbstract = "An abstract was not available in the cited source. See the source for the published metadata.";

type RecordInput = {
  title: string;
  authors: string[];
  institution: string;
  department: string;
  supervisor: string | null;
  research_type: string;
  academic_level: string | null;
  publication_year: number | null;
  completion_year: number | null;
  completion_status: string;
  abstract: string | null;
  summary: string | null;
  keywords: string[];
  research_domain: string;
  doi: string | null;
  publication_url: string | null;
  pdf_url: string | null;
  dataset_url: string | null;
  source_code_url: string | null;
  source_urls: string[];
  source_type: string;
  affiliation_evidence: string;
  verification_status: string;
  verified_at?: string | null;
};
type ResearchRecord = RecordInput & {
  id: string;
  verified_at: string | null;
  imported_at: null;
  is_demo: false;
  import_eligible: boolean;
  review_reason?: string;
};

const { values } = parseArgs({
  options: {
    apply: { type: "boolean" },
    check: { type: "boolean" },
    "verified-on": { type: "string", default: "2026-12-11" },
  },
});
if (values.apply && values.check) throw new Error("Choose either --apply or --check.");
if (!/^\d{4}-\d{2}-\d{2}$/.test(values["verified-on"]) || !Number.isFinite(Date.parse(values["verified-on"]))) {
  throw new Error("Use an ISO verification date.");
}

const normalize = (value: string) => value.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const slug = (value: string) => normalize(value.replace(/&/g, " and ")).replaceAll(" ", "-");
const tidy = (value: string) => value.replace(/\s+/g, " ").trim();
const knownYear = (value: number | null) => Number.isInteger(value) && value! >= 1900 && value! <= 2100;
const cleanList = (value: string[]) => [...new Set(value.map(tidy).filter(Boolean))];

function webUrl(value: string | null) {
  if (!value) return null;
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password || url.href.length > 2048) {
    throw new Error(`Expected a public HTTPS URL at host ${url.hostname}`);
  }
  return url.href;
}

function recordId(record: RecordInput) {
  const key = [normalize(record.title), normalize(record.department), normalize(record.research_type)].join("|");
  const digest = createHash("sha256").update(`researchhub:ruet:${key}`).digest("hex").slice(0, 32);
  return [digest.slice(0, 8), digest.slice(8, 12), digest.slice(12, 16), digest.slice(16, 20), digest.slice(20)].join("-");
}

function normalizeRecord(record: RecordInput): ResearchRecord {
  if (normalize(record.institution.replace(/&/g, " and ")) !== normalize(institution.replace(/&/g, " and "))) {
    throw new Error(`Unexpected institution for ${record.title}`);
  }
  const title = tidy(record.title);
  const authors = cleanList(record.authors);
  const keywords = cleanList(record.keywords);
  const doi = record.doi?.trim().replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, "").toLowerCase() || null;
  const sourceUrls = [...new Set(record.source_urls.map(webUrl).filter((url): url is string => Boolean(url)))];
  const verification = record.verification_status;
  if (!["verified", "needs_review"].includes(verification)) throw new Error(`Unexpected verification value for ${title}`);
  if (verification === "verified" && (
    title.length < 5 || title.length > 300 || !authors.length || authors.length > 20 || authors.some((author) => author.length > 150) ||
    !keywords.length || keywords.length > 20 || keywords.some((keyword) => keyword.length > 80) ||
    !types.some((type) => type === record.research_type) || !sourceUrls.length || !record.affiliation_evidence ||
    (doi && !/^10\.\d{4,9}\/\S{1,135}$/.test(doi)) || (record.supervisor?.length ?? 0) > 150 ||
    (record.publication_year !== null && !knownYear(record.publication_year)) ||
    (record.completion_year != null && !knownYear(record.completion_year))
  )) throw new Error(`Verified record does not satisfy import requirements: ${title}`);
  const result: ResearchRecord = {
    ...record,
    id: recordId(record),
    title, authors, institution, keywords, doi,
    publication_url: webUrl(record.publication_url),
    pdf_url: webUrl(record.pdf_url),
    dataset_url: webUrl(record.dataset_url),
    source_code_url: webUrl(record.source_code_url),
    source_urls: sourceUrls,
    completion_year: record.completion_year ?? null,
    verified_at: verification === "verified" ? record.verified_at ?? values["verified-on"] : null,
    imported_at: null,
    is_demo: false,
    import_eligible: verification === "verified" && knownYear(record.publication_year ?? record.completion_year),
  };
  if (verification === "needs_review") result.review_reason ??= record.affiliation_evidence;
  return result;
}

const inputs = [
  "data/ruet-cse-input.json",
  "data/ruet-engineering-input.json",
  "data/ruet-publications-additional.json",
  "data/ruet-theses-additional.json",
  "data/swarm/cse-ece-ete.json",
  "data/swarm/eee.json",
  "data/swarm/mech-mecha-ipe.json",
  "data/swarm/civil-arch-urp.json",
  "data/swarm/mat-chem-sci.json",
  "data/swarm/theses-alumni.json",
];
const verified: ResearchRecord[] = [];
const review: ResearchRecord[] = [];
const byDoi = new Map<string, ResearchRecord>();
const byTitle = new Map<string, ResearchRecord[]>();

for (const path of inputs) {
  const rows = JSON.parse(readFileSync(path, "utf8")) as RecordInput[];
  for (const row of rows) {
    const record = normalizeRecord(row);
    if (record.verification_status === "needs_review") {
      review.push(record);
      continue;
    }
    const titleType = `${normalize(record.title)}|${record.research_type}`;
    const similar = byTitle.get(titleType) ?? [];
    const normalizedAuthors = record.authors.map(normalize);
    const duplicate = (record.doi ? byDoi.get(record.doi) : undefined) ??
      similar.find((entry) => entry.authors.some((author) => normalizedAuthors.includes(normalize(author))));
    if (duplicate) {
      duplicate.source_urls = [...new Set([...duplicate.source_urls, ...record.source_urls])];
      continue;
    }
    if (record.doi) byDoi.set(record.doi, record);
    byTitle.set(titleType, [...similar, record]);
    verified.push(record);
  }
}

verified.sort((left, right) => Number(right.import_eligible) - Number(left.import_eligible) || left.department.localeCompare(right.department) || left.title.localeCompare(right.title));
review.sort((left, right) => left.title.localeCompare(right.title));
if (!verified.length) throw new Error("No verified RUET records.");

const sourceIndex: Record<string, { origin: string; record_ids: string[] }> = {};
for (const record of [...verified, ...review]) {
  for (const url of record.source_urls) {
    sourceIndex[url] ??= { origin: new URL(url).hostname, record_ids: [] };
    if (!sourceIndex[url].record_ids.includes(record.id)) sourceIndex[url].record_ids.push(record.id);
  }
}

function workUrl(record: ResearchRecord) {
  if (record.publication_url) return record.publication_url;
  if (record.doi) return `https://doi.org/${record.doi.split("/").map(encodeURIComponent).join("/")}`;
  return record.pdf_url;
}

const prepared = verified.filter((record) => record.import_eligible).map((record) => ({
  id: record.id,
  title: record.title,
  authors: record.authors,
  supervisor: record.supervisor,
  department: record.department,
  department_slug: slug(record.department),
  university: institution,
  publication_year: record.publication_year ?? record.completion_year,
  abstract: record.abstract ?? record.summary ?? missingAbstract,
  keywords: record.keywords,
  category: record.research_domain,
  category_slug: slug(record.research_domain),
  doi: record.doi,
  work_url: workUrl(record),
  source_url: workUrl(record) ?? record.source_urls[0],
  pdf_url: record.pdf_url,
  dataset_url: record.dataset_url,
}));
if (prepared.some((row) => row.abstract.length < 30 || row.abstract.length > 10000)) {
  throw new Error("An abstract or summary exceeds the catalog storage limit.");
}

const json = JSON.stringify(prepared, null, 2);
const dollarTag = "$ruet_catalog$";
if (json.includes(dollarTag)) throw new Error("Dataset contains the SQL document delimiter.");

const sql = `-- Generated by scripts/import-ruet-research.ts. Run as the Supabase database owner.
-- Only verified records with a documented publication or completion year are imported.
-- Uses the existing constraints, RLS, buckets and grants. Only refreshes verified links
-- on catalog rows previously imported with the same identity.
begin;

select pg_advisory_xact_lock(hashtext('researchhub:ruet:catalog-import'));

create temporary table ruet_catalog_import on commit drop as
select * from jsonb_to_recordset(${dollarTag}
${json}
${dollarTag}::jsonb) as record (
  id uuid, title text, authors text[], supervisor text, department text,
  department_slug text, university text, publication_year integer, abstract text,
  keywords text[], category text, category_slug text, doi text,
  work_url text, source_url text, pdf_url text, dataset_url text
);

insert into public.departments (name, slug)
select distinct department, department_slug from ruet_catalog_import
on conflict (slug) do nothing;

insert into public.research_categories (name, slug)
select distinct category, category_slug from ruet_catalog_import
on conflict (slug) do nothing;

with refreshed as (
  update public.research_papers as p
  set source_url = coalesce(r.work_url, p.source_url),
      pdf_url = coalesce(r.pdf_url, p.pdf_url)
  from ruet_catalog_import r
  where p.id = r.id and p.owner_id is null
    and p.verification_status = 'verified' and p.status = 'approved'
    and p.university = r.university and p.title = r.title and p.authors = r.authors
    and (p.source_url is distinct from coalesce(r.work_url, p.source_url)
      or p.pdf_url is distinct from coalesce(r.pdf_url, p.pdf_url))
  returning p.id
), inserted as (
  insert into public.research_papers (
    id, owner_id, title, authors, supervisor, department_id, university,
    publication_year, abstract, keywords, category_id, status, verification_status,
    doi, source_url, pdf_url, dataset_url, featured, published_at
  )
  select r.id, null, r.title, r.authors, r.supervisor, d.id, r.university,
    r.publication_year, r.abstract, r.keywords, c.id, 'approved', 'verified',
    r.doi, r.source_url, r.pdf_url, r.dataset_url, false, current_timestamp
  from ruet_catalog_import r
  join public.departments d on d.slug = r.department_slug
  join public.research_categories c on c.slug = r.category_slug
  where not exists (
    select 1 from public.research_papers p
    where (r.doi is not null and lower(p.doi) = lower(r.doi))
      or (
        lower(p.university) = lower(r.university)
        and regexp_replace(lower(p.title), '[^[:alnum:]]+', '', 'g') =
          regexp_replace(lower(r.title), '[^[:alnum:]]+', '', 'g')
        and (p.authors && r.authors)
        and p.publication_year = r.publication_year
      )
  )
  on conflict (id) do nothing
  returning id
)
select (select count(*) from inserted) as inserted_verified_records,
       (select count(*) from refreshed) as refreshed_publication_links;

notify pgrst, 'reload schema';
commit;
`;

const csvColumns = [
  "id", "title", "authors", "institution", "department", "supervisor", "research_type",
  "academic_level", "publication_year", "completion_year", "completion_status", "abstract",
  "summary", "keywords", "research_domain", "doi", "publication_url", "pdf_url", "dataset_url",
  "source_code_url", "source_urls", "source_type", "affiliation_evidence", "verification_status",
  "verified_at", "imported_at", "is_demo", "import_eligible",
] as const;
const csvValue = (value: ResearchRecord[typeof csvColumns[number]]) => {
  const text = Array.isArray(value) ? value.join(" | ") : String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
};
const csv = [csvColumns.join(","), ...verified.map((record) => csvColumns.map((key) => csvValue(record[key])).join(","))].join("\n") + "\n";
const toJson = (data: unknown) => `${JSON.stringify(data, null, 2)}\n`;
const outputs = [
  ["data/ruet-research-verified.json", toJson(verified)],
  ["data/ruet-research-review.json", toJson(review)],
  ["data/ruet-research-sources.json", toJson(sourceIndex)],
  ["data/ruet-research-verified.csv", csv],
  ["supabase/ruet-research-seed.sql", sql],
] as const;

for (const [path, contents] of outputs) {
  if (values.check) {
    if (readFileSync(path, "utf8") !== contents) throw new Error(`${path} is out of date.`);
  } else {
    writeFileSync(path, contents);
  }
}
console.log(`${verified.length} verified, ${prepared.length} SQL-eligible, ${review.length} awaiting review, ${Object.keys(sourceIndex).length} source links.`);

if (values.apply) {
  // libpq obtains host/user/password through its regular configuration, e.g. a PGSERVICE entry.
  if (!process.env.PGSERVICE && !process.env.PGHOST) throw new Error("Set PGSERVICE or explicit PGHOST and database options before applying.");
  const result = spawnSync("psql", ["--no-psqlrc", "--set=ON_ERROR_STOP=1", "--file", resolve("supabase/ruet-research-seed.sql")], { stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
