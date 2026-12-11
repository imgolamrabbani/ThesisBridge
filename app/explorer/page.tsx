import type { Metadata } from "next";
import { ExplorerForm } from "@/components/explorer-form";

export const metadata: Metadata = { title: "Thesis Topic Explorer" };

export default function ExplorerPage() {
  return (
    <>
      <section className="page-intro"><div className="shell">
        <p className="eyebrow">Develop your thesis idea</p>
        <h1>Thesis Topic Explorer</h1>
        <p>Compare a working title or research idea with previous work in the repository.</p>
      </div></section>
      <div className="shell content-section"><ExplorerForm /></div>
    </>
  );
}
