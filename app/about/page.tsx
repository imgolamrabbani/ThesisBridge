import type { Metadata } from "next";
import Link from "next/link";
import { siteName, universityName } from "@/lib/config";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="shell reading-page about-page">
      <header className="reading-header">
        <h1>About {siteName}</h1>
        {universityName ? <p>{universityName}</p> : null}
      </header>
      <div className="publication-layout">
        <nav aria-label="On this page" className="publication-metadata about-outline">
          <h2>On this page</h2>
          <ul>
            <li><a href="#repository-scope">Repository scope</a></li>
            <li><a href="#guidelines">Submission guidelines</a></li>
            <li><a href="#sources">Sources and academic integrity</a></li>
          </ul>
        </nav>
        <div className="publication-text about-text">
          <section className="publication-section" aria-labelledby="repository-scope">
            <h2 id="repository-scope">Repository scope</h2>
            <p>{siteName} brings thesis metadata, available files, and links to original publications into a searchable collection. Students can review prior work before choosing a topic and submit their own research for review.</p>
          </section>
          <section className="publication-section" aria-labelledby="guidelines">
            <h2 id="guidelines">Submission guidelines</h2>
            <ol>
              <li>Use the title and author names as they appear on the thesis. Add a concise abstract and specific keywords.</li>
              <li>Include the department, publication year, and research domain. Add a supervisor and a DOI or source link when available.</li>
              <li>Upload files only when you have permission to share them. Link to the publisher or repository for copyrighted material.</li>
              <li>Remove confidential information and personal data from attachments. Save a draft to check the record before submitting it for review.</li>
            </ol>
            <Link href="/submit" className="text-link">Submit research</Link>
          </section>
          <section className="publication-section" aria-labelledby="sources">
            <h2 id="sources">Sources and academic integrity</h2>
            <p>Records may come from student submissions or openly accessible academic sources. A source-verified label means that the metadata was checked against a public source. Demonstration records use fictional study descriptions and carry a demonstration label.</p>
            <p>Verify references against their original publications and credit authors in your own work. Topic Explorer compares wording within this archive. Consult your supervisor and search the wider literature to assess novelty.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
