"use client";

import { useActionState, useState } from "react";
import { Check, Plus, X } from "lucide-react";
import { deleteTaxonomy, reviewSubmission, saveTaxonomy } from "@/app/(account)/admin/actions";
import { SmallAction } from "@/components/account/actions";
import type { Taxonomy } from "@/lib/research";

type TaxonomyTable = "departments" | "research_categories";

function TaxonomyForm({ table, entry }: { table: TaxonomyTable; entry?: Taxonomy }) {
  const [name, setName] = useState(entry?.name ?? "");
  const [customSlug, setCustomSlug] = useState("");
  const suggestedSlug = name.trim().normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const action = saveTaxonomy.bind(null, table, entry?.id ?? null);
  const [state, submit, pending] = useActionState(async (prior: Awaited<ReturnType<typeof action>>, payload: FormData) => {
    const result = await action(prior, payload);
    if (!entry && result.message) {
      setName("");
      setCustomSlug("");
    }
    return result;
  }, {});

  return (
    <form action={submit} className="account-form">
      <label className="account-field">{entry ? "New name" : "Name"}
        <input name="name" minLength={2} maxLength={120} value={name} onChange={(event) => setName(event.target.value)} required />
      </label>
      {!entry && <label className="account-field">URL label
        <input name="slug" maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" value={customSlug || suggestedSlug}
          onChange={(event) => setCustomSlug(event.target.value)} required />
        <span className="account-help">Use lowercase letters, numbers, and hyphens.</span>
      </label>}
      {state.error && <p className="account-alert" role="alert">{state.error}</p>}
      {state.message && <p className="account-alert account-success" role="status">{state.message}</p>}
      <button type="submit" className="button button-secondary" disabled={pending}>
        {entry ? "Save name" : <><Plus size={16} aria-hidden="true" /> Add entry</>}
      </button>
    </form>
  );
}

export function TaxonomyManager({ title, table, entries }: { title: string; table: TaxonomyTable; entries: Taxonomy[] }) {
  return (
    <section className="panel account-section">
      <div className="account-section-head"><h2>{title}</h2></div>
      <details className="account-details">
        <summary>Add {table === "departments" ? "a department" : "a research domain"}</summary>
        <TaxonomyForm table={table} />
      </details>
      <ul className="account-taxonomy-list">
        {entries.map((entry) => (
          <li key={entry.id}>
            <details className="account-details">
              <summary>{entry.name}</summary>
              <TaxonomyForm table={table} entry={entry} />
              <SmallAction
                action={deleteTaxonomy.bind(null, table, entry.id)}
                className="account-text-button account-danger"
                confirmation={`Remove “${entry.name}”? Existing records that reference this entry will prevent removal.`}
              >Remove entry</SmallAction>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ReviewForm({ paperId }: { paperId: string }) {
  const [feedback, setFeedback] = useState("");
  const [state, action, pending] = useActionState(reviewSubmission.bind(null, paperId), {});

  return (
    <form action={action} className="account-form">
      <label className="account-field">Reviewer feedback
        <textarea name="feedback" rows={5} maxLength={2000} value={feedback} onChange={(event) => setFeedback(event.target.value)} />
        <span className="account-help">Feedback is required for rejection and visible to the submitter.</span>
      </label>
      {state.error && <p className="account-alert" role="alert">{state.error}</p>}
      <div className="account-buttons">
        <button className="button button-primary" type="submit" name="decision" value="approved" disabled={pending}><Check size={17} aria-hidden="true" /> Approve</button>
        <button className="button button-secondary account-danger" type="submit" name="decision" value="rejected" disabled={pending}><X size={17} aria-hidden="true" /> Reject</button>
      </div>
    </form>
  );
}
