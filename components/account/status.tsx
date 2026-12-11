import { submissionStatusLabels, type SubmissionStatus } from "@/lib/account";

export function SubmissionStatusPill({ status }: { status: SubmissionStatus }) {
  return <span className={`account-status account-status-${status}`}>{submissionStatusLabels[status]}</span>;
}

export function accountDate(value: string) {
  return new Intl.DateTimeFormat("en", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(value));
}
