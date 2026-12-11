export function accountDestination(value: string | null | undefined, fallback = "/dashboard") {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.includes("\\") || Array.from(value).some((character) => character.charCodeAt(0) < 32)) {
    return fallback;
  }

  const target = new URL(value, "https://research.invalid");
  return target.origin === "https://research.invalid" && !target.pathname.startsWith("//")
    ? `${target.pathname}${target.search}${target.hash}`
    : fallback;
}

export function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export const submissionStatuses = ["draft", "pending", "approved", "rejected"] as const;
export type SubmissionStatus = (typeof submissionStatuses)[number];

export const submissionStatusLabels: Record<SubmissionStatus, string> = {
  draft: "Draft",
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
};

export type Taxonomy = { id: string; name: string; slug: string };
