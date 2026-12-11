import Link from "next/link";
import { RecordLabel } from "@/components/record-label";
import type { Match } from "@/lib/research";

export function MatchList({ matches }: { matches: Match[] }) {
  return (
    <ol className="match-list" aria-label="Research ranked by text similarity">
      {matches.map((match) => {
        const score = Math.min(100, Math.max(0, Number(match.score)));
        const metadata = [match.category_name, match.publication_year].filter(Boolean).join(" · ");

        return (
          <li className="match-card" key={match.paper_id}>
            <div>
              <h3><Link href={`/research/${match.paper_id}`}>{match.title}</Link></h3>
              <div className="match-meta">
                {metadata ? <span>{metadata}</span> : null}
                <RecordLabel status={match.verification_status} />
              </div>
              {match.matching_keywords.length > 0 ? (
                <p className="match-keywords"><strong>Matched keywords</strong> {match.matching_keywords.join(" · ")}</p>
              ) : null}
            </div>
            <div className="match-score">
              <span aria-hidden="true">{Math.round(score)}% similarity</span>
              <meter min={0} max={100} value={score} aria-label="Text similarity score" aria-valuetext={`${Math.round(score)} percent`}>
                {score}%
              </meter>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
