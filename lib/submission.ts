import { isUuid } from "@/lib/account";

export const attachmentLimit = 10 * 1024 * 1024;
export const fileBucket = "research-files";

export type SubmissionFields = {
  title: string;
  authors: string[];
  department_id: string;
  supervisor: string | null;
  university: string;
  publication_year: number;
  abstract: string;
  keywords: string[];
  category_id: string;
  pdf_url: string | null;
  dataset_url: string | null;
  source_url: string | null;
  doi: string | null;
};

export type EditableSubmission = SubmissionFields & {
  id: string;
  updated_at: string;
  status: "draft" | "rejected";
  pdf_path: string | null;
  dataset_path: string | null;
};

export const editableSubmissionFields = "id,updated_at,status,title,authors,department_id,supervisor,university,publication_year,abstract,keywords,category_id,pdf_url,dataset_url,source_url,doi,pdf_path,dataset_path";

export const attachmentTypes = ["pdf", "dataset"] as const;
type AttachmentType = (typeof attachmentTypes)[number];

const mimeTypes: Record<string, string> = {
  pdf: "application/pdf",
  csv: "text/csv",
  tsv: "text/tab-separated-values",
  json: "application/json",
  zip: "application/zip",
};

export const allowedAttachmentExtensions = {
  pdf: ".pdf",
  dataset: ".csv,.tsv,.json,.zip",
} satisfies Record<AttachmentType, string>;

function textValue(form: FormData, key: string) {
  return String(form.get(key) ?? "").trim();
}

function contentUrl(form: FormData, key: string, label: string) {
  const raw = textValue(form, key);
  if (!raw) return null;
  const value = URL.parse(raw);
  if (!value || !["http:", "https:"].includes(value.protocol) || value.username || value.password || value.href.length > 2048) {
    throw new Error(`Enter a complete HTTP or HTTPS address for ${label}.`);
  }
  return value.href;
}

export function readSubmissionForm(form: FormData): SubmissionFields {
  const title = textValue(form, "title");
  const authors = textValue(form, "authors").split(/\r?\n/).map((author) => author.trim()).filter(Boolean);
  const department = textValue(form, "department");
  const supervisor = textValue(form, "supervisor");
  const university = textValue(form, "university");
  const year = Number(textValue(form, "year"));
  const abstract = textValue(form, "abstract");
  const keywords = [...new Set(textValue(form, "keywords").split(",").map((keyword) => keyword.trim()).filter(Boolean))];
  const category = textValue(form, "category");
  const doi = textValue(form, "doi").replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, "").replace(/^doi:\s*/i, "");

  if (title.length < 5 || title.length > 300) throw new Error("Enter a title between 5 and 300 characters.");
  if (!authors.length || authors.length > 20 || authors.some((author) => author.length > 150)) {
    throw new Error("Enter one to 20 authors, with one author per line and up to 150 characters per name.");
  }
  if (!isUuid(department) || !isUuid(category)) throw new Error("Choose a department and research domain.");
  if (supervisor.length > 150) throw new Error("The supervisor name must be at most 150 characters.");
  if (university.length < 2 || university.length > 150) throw new Error("Enter a university name between 2 and 150 characters.");
  if (!Number.isInteger(year) || year < 1900 || year > 2100) throw new Error("Enter a publication year from 1900 through 2100.");
  if (abstract.length < 30 || abstract.length > 10000) throw new Error("Enter an abstract between 30 and 10,000 characters.");
  if (!keywords.length || keywords.length > 20 || keywords.some((keyword) => keyword.length > 80)) {
    throw new Error("Enter one to 20 comma-separated keywords, with each keyword up to 80 characters.");
  }
  if (doi && (doi.length > 150 || !/^10\.\d{4,9}\/\S+$/.test(doi))) throw new Error("Enter a valid DOI, such as 10.1234/example.");

  return {
    title,
    authors,
    department_id: department,
    supervisor: supervisor || null,
    university,
    publication_year: year,
    abstract,
    keywords,
    category_id: category,
    pdf_url: contentUrl(form, "pdfUrl", "the PDF link"),
    dataset_url: contentUrl(form, "datasetUrl", "the dataset link"),
    source_url: contentUrl(form, "sourceUrl", "the original publication link"),
    doi: doi || null,
  };
}

export async function prepareAttachment(file: File, kind: AttachmentType) {
  const label = kind === "pdf" ? "PDF" : "dataset";
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!allowedAttachmentExtensions[kind].split(",").includes(`.${extension}`)) {
    throw new Error(kind === "pdf" ? "Choose a PDF file." : "Choose a CSV, TSV, JSON, or ZIP dataset.");
  }
  if (!file.size || file.size > attachmentLimit) throw new Error(`The ${label} must contain data and be 10 MB or smaller.`);

  const header = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  if (extension === "pdf" && String.fromCharCode(...header) !== "%PDF-") throw new Error("The selected file does not have a valid PDF header.");
  if (extension === "zip" && (header[0] !== 0x50 || header[1] !== 0x4b || ![0x03, 0x05, 0x07].includes(header[2]))) {
    throw new Error("The selected dataset does not have a valid ZIP header.");
  }

  const basename = file.name.slice(0, -(extension.length + 1)).normalize("NFKD")
    .replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 65).replace(/^-+|-+$/g, "");
  return {
    file,
    contentType: mimeTypes[extension],
    name: `${crypto.randomUUID()}-${basename || label.toLowerCase()}.${extension}`,
  };
}

export function attachmentName(path: string) {
  return (path.split("/").at(-1) ?? "").replace(/^[0-9a-f-]{36}-/i, "");
}
