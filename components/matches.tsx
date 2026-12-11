import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { RecordLabel } from "@/components/research-card";
import type { Match } from "@/lib/research";

export function MatchList({ matches }: { matches: Match[] }) {
  return (
    <ul className="match-list">
      {matches.map((match) => {
        const score = Math.min(100, Math.max(0, Number(match.score)));
        return (
          <li className="match-card" key={match.paper_id}>
            <div>
              <p className="card-meta">{[match.category_name, match.publication_year].filter(Boolean).join(" · ")}</p>
              <h3><Link href={`/research/${match.paper_id}`}>{match.title} <ArrowUpRight size={17} /></Link></h3>
              <RecordLabel status={match.verification_status} />
              {match.matching_keywords.length > 0 && <ul className="tag-list" aria-label="Matching keywords">{match.matching_keywords.map((keyword) => <li key={keyword}>{keyword}</li>)}</ul>}
            </div>
            <div className="match-score">
              <strong>{Math.round(score)}%</strong>
              <span>Text similarity</span>
              <meter min={0} max={100} value={score} aria-label="Text similarity score">{score}%</meter>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
