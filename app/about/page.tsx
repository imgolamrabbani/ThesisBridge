import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Compass, FileText } from "lucide-react";
import { siteName, universityName } from "@/lib/config";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <>
      <section className="page-intro"><div className="shell">
        <p className="eyebrow">{universityName || "University research repository"}</p>
        <h1>About {siteName}</h1>
        <p>A place to find previous research and preserve the work students produce.</p>
      </div></section>
      <div className="shell prose content-section">
        <h2>From a research question to the archive</h2>
        <p>{siteName} brings thesis metadata, available files, and links to original publications into one searchable collection. Students can review related work before committing to a topic and submit their own work for review.</p>
        <div className="about-links">
          <Link href="/research"><BookOpen size={20} /> Browse research <ArrowUpRight size={16} /></Link>
          <Link href="/explorer"><Compass size={20} /> Explore a topic <ArrowUpRight size={16} /></Link>
          <Link href="/submit"><FileText size={20} /> Submit research <ArrowUpRight size={16} /></Link>
        </div>
        <h2 id="guidelines">Submission guidelines</h2>
        <ol>
          <li>Use the title and author names as they appear on the thesis. Add a concise abstract and specific keywords.</li>
          <li>Include the department, publication year, and research domain. Add a supervisor and a DOI or source link when available.</li>
          <li>Upload files only when you have permission to share them. Link to the publisher or repository for copyrighted material.</li>
          <li>Remove confidential information and personal data from attachments. Save a draft to check the record before submitting it for review.</li>
        </ol>
        <h2>Sources and academic integrity</h2>
        <p>Records may come from student submissions or openly accessible academic sources. A source-verified label means that the metadata was checked against a public source. Demonstration records use fictional study descriptions to show how the archive works and are labeled on every record.</p>
        <p>Verify references against their original publications and credit authors in your own work. Topic Explorer compares wording within this archive. Use your supervisor and a broader literature search to assess novelty.</p>
      </div>
    </>
  );
}
