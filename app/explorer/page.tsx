import type { Metadata } from "next";
import { ExplorerForm } from "@/components/explorer-form";

export const metadata: Metadata = { title: "Thesis Topic Explorer" };

export default function ExplorerPage() {
  return (
    <div className="shell reading-page explorer-page">
      <header className="reading-header">
        <h1>Thesis Topic Explorer</h1>
        <p>Compare a working title or short proposal with published records in the repository.</p>
      </header>
      <ExplorerForm />
    </div>
  );
}
