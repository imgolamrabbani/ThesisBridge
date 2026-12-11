import "server-only";
import records from "@/data/ruet-research-verified.json";

const eligibleRecords = new Map(records.filter((record) => record.import_eligible).map((record) => [record.id, record]));

export function getRuetMetadata(id: string) {
  return eligibleRecords.get(id);
}
