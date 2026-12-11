import type { Metadata } from "next";
import { Archive, type ArchiveProps } from "@/components/archive";

export const metadata: Metadata = { title: "Research Repository" };

export default function ResearchPage(props: ArchiveProps) {
  return <Archive {...props} />;
}
