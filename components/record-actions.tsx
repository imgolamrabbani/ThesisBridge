"use client";

import { useState, useTransition } from "react";
import { Bookmark, Check, Copy } from "lucide-react";
import { setBookmark } from "@/app/research/actions";

export function BookmarkControl({ id, saved: initial }: { id: string; saved: boolean }) {
  const [saved, setSaved] = useState(initial);
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  function toggle() {
    setError("");
    start(async () => {
      try {
        const next = await setBookmark(id, !saved);
        if (next.error) setError(next.error);
        else setSaved(next.saved);
      } catch {
        setError("The bookmark could not be updated.");
      }
    });
  }

  return (
    <div className="record-action">
      <button type="button" className="button button-secondary" aria-pressed={saved} disabled={pending} onClick={toggle}>
        <Bookmark size={17} fill={saved ? "currentColor" : "none"} /> {pending ? "Updating…" : "Bookmark"}
      </button>
      {error && <small role="alert">{error}</small>}
    </div>
  );
}

export function CitationCopy({ citation }: { citation: string }) {
  const [result, setResult] = useState<"copied" | "error" | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(citation);
      setResult("copied");
    } catch {
      setResult("error");
    }
  }

  return (
    <div className="record-action">
      <button type="button" className="button button-secondary" onClick={copy}>
        {result === "copied" ? <Check size={17} /> : <Copy size={17} />}
        {result === "copied" ? "Citation copied" : "Copy citation"}
      </button>
      <span className="sr-only" role="status">{result === "copied" ? "Citation copied to clipboard." : ""}</span>
      {result === "error" && <small role="alert">Select and copy the citation text below.</small>}
    </div>
  );
}
