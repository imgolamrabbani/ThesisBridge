import type { Paper } from "@/lib/research";

export function RecordLabel({ status }: { status: Paper["verification_status"] }) {
  if (status === "synthetic") return <span className="record-label record-label-demo">Demonstration record</span>;
  if (status === "verified") return <span className="record-label record-label-verified">Source verified</span>;
  return null;
}
