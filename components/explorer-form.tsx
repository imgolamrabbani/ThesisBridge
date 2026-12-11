"use client";

import { useActionState, useState } from "react";
import { ArrowRight, Info } from "lucide-react";
import { explore, type ExplorerState } from "@/app/explorer/actions";
import { MatchList } from "@/components/matches";
import { PageState } from "@/components/page-state";

const initial: ExplorerState = { idea: "", matches: null };
const examples = ["Campus drainage and stormwater on university grounds", "Keyword extraction from thesis abstracts"];

export function ExplorerForm() {
  const [idea, setIdea] = useState("");
  const [state, action, pending] = useActionState(explore, initial);

  return (
    <div className="explorer-layout">
      <form action={action} className="panel explorer-form">
        <div className="field">
          <label htmlFor="thesis-idea">Your proposed thesis idea</label>
          <textarea id="thesis-idea" name="idea" minLength={8} maxLength={600} rows={5} value={idea} onChange={(event) => setIdea(event.target.value)} required placeholder="Enter a working title or describe your topic in a few sentences." aria-describedby="idea-length explorer-note" />
          <small id="idea-length">{idea.length} of 600 characters</small>
        </div>
        <button type="submit" className="button button-primary" disabled={pending}>{pending ? "Finding matches…" : "Find related research"} <ArrowRight size={17} /></button>
        <div className="example-ideas">
          <p>Try an example</p>
          {examples.map((example) => <button type="button" className="pill" key={example} onClick={() => setIdea(example)}>{example}</button>)}
        </div>
      </form>
      <div className="explorer-note" id="explorer-note">
        <Info size={20} />
        <p>Scores estimate wording and keyword overlap with published records. This tool does not detect plagiarism or establish research novelty. An idea can be well studied even if there are no matches here.</p>
      </div>
      <div aria-live="polite" aria-busy={pending}>
        {state.error && <PageState problem title="Topic search unavailable" message={state.error} />}
        {state.matches && (state.matches.length > 0 ? (
          <section className="explorer-results"><h2>Related research</h2><p className="muted">Matches for “{state.idea}”</p><MatchList matches={state.matches} /></section>
        ) : <PageState title="No close matches found" message="Try using a shorter description with the core subject and method." />)}
      </div>
    </div>
  );
}
