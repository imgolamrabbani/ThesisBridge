"use client";

import { useActionState, useRef, useState } from "react";
import { explore, type ExplorerState } from "@/app/explorer/actions";
import { MatchList } from "@/components/matches";
import { PageState } from "@/components/page-state";

const initial: ExplorerState = { idea: "", matches: null };
const examples = ["Campus drainage and stormwater on university grounds", "Keyword extraction from thesis abstracts"];

export function ExplorerForm() {
  const [idea, setIdea] = useState("");
  const [state, action, pending] = useActionState(explore, initial);
  const ideaInput = useRef<HTMLTextAreaElement>(null);

  function fillExample(example: string) {
    setIdea(example);
    ideaInput.current?.focus();
  }

  return (
    <div className="topic-layout">
      <form action={action} className="topic-form" aria-label="Compare a thesis idea">
        <div className="field">
          <label htmlFor="thesis-idea">Your proposed thesis idea</label>
          <textarea
            id="thesis-idea"
            name="idea"
            ref={ideaInput}
            minLength={8}
            maxLength={600}
            rows={5}
            value={idea}
            onChange={(event) => setIdea(event.target.value)}
            required
            placeholder="e.g. Mapping campus flood risk using rainfall and drainage data"
            aria-describedby="idea-length explorer-note"
          />
        </div>
        <div className="topic-form-actions">
          <button type="submit" className="button button-primary" disabled={pending}>
            {pending ? "Finding matches…" : "Find related research"}
          </button>
          <small id="idea-length">{idea.length} of 600 characters</small>
        </div>
      </form>
      <div className="topic-results" aria-live="polite" aria-busy={pending}>
        {pending ? (
          <p className="topic-pending">Comparing your idea with published records…</p>
        ) : state.error ? (
          <PageState problem title="Topic search unavailable" message={state.error} />
        ) : state.matches ? (
          state.matches.length > 0 ? (
            <section aria-labelledby="topic-related">
              <h2 id="topic-related">Related research</h2>
              <p className="topic-result-context">Matches for “{state.idea}”. Scores reflect wording and keyword overlap.</p>
              <MatchList matches={state.matches} />
            </section>
          ) : (
            <PageState title="No close matches found" message="Try using a shorter description with the core subject and method." />
          )
        ) : null}
      </div>
      <aside className="topic-guide">
        <section aria-labelledby="topic-examples">
          <h2 id="topic-examples">Example queries</h2>
          <ul>
            {examples.map((example) => (
              <li key={example}>
                <button type="button" onClick={() => fillExample(example)}>{example}</button>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="topic-method">
          <h2 id="topic-method">Interpreting the scores</h2>
          <p id="explorer-note">Scores estimate wording and keyword overlap with published records. Assess originality through a wider literature review.</p>
        </section>
      </aside>
    </div>
  );
}
