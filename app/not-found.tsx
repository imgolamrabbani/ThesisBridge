import { PageState } from "@/components/page-state";

export default function NotFound() {
  return <div className="shell content-section"><PageState title="Page unavailable" message="The page may have moved or may require permission to view." action={{ href: "/research", label: "Browse the repository" }} /></div>;
}
