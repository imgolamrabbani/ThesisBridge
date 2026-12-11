import "server-only";
import records from "@/data/ruet-research-verified.json";
import { doiLink, type Paper, validExternalUrl } from "@/lib/research";

const eligibleRecords = new Map(records.filter((record) => record.import_eligible).map((record) => [record.id, record]));

export function getRuetMetadata(id: string) {
  return eligibleRecords.get(id);
}


export function getPublicationUrl(paper: Paper, metadata = getRuetMetadata(paper.id)) {
  if (paper.verification_status === "verified" && metadata) {
    return validExternalUrl(metadata.publication_url) ?? doiLink(paper.doi);
  }

  return validExternalUrl(paper.source_url) ?? doiLink(paper.doi);
}
