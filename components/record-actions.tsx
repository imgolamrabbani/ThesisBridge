"use client";

import { useState, useTransition } from "react";
import { Bookmark, Check, Copy, Heart } from "lucide-react";
import { setBookmark } from "@/app/research/actions";
import type { BookmarkListType } from "@/lib/research";

function SaveListButton({
  id,
  saved: initial,
  listType,
  label,
  activeLabel,
}: {
  id: string;
  saved: boolean;
  listType: BookmarkListType;
  label: string;
  activeLabel: string;
}) {
  const [saved, setSaved] = useState(initial);
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const Icon = listType === "favorite" ? Heart : Bookmark;

  function toggle() {
    setError("");
    start(async () => {
      try {
        const next = await setBookmark(id, !saved, listType);
        if (next.error) setError(next.error);
        else setSaved(next.saved);
      } catch {
        setError(listType === "read_later" ? "Your reading list could not be updated." : "Your favorites could not be updated.");
      }
    });
  }

  return (
    <div className="record-action">
      <button type="button" className="button button-secondary" aria-pressed={saved} disabled={pending} onClick={toggle}>
        <Icon size={17} fill={saved ? "currentColor" : "none"} /> {pending ? "Updating…" : saved ? activeLabel : label}
      </button>
      {error && <small role="alert">{error}</small>}
    </div>
  );
}

export function BookmarkControl({
  id,
  favorite,
  readLater,
}: {
  id: string;
  favorite: boolean;
  readLater: boolean;
}) {
  return (
    <div className="record-save-group">
      <SaveListButton id={id} saved={favorite} listType="favorite" label="Favorite" activeLabel="Favorited" />
      <SaveListButton id={id} saved={readLater} listType="read_later" label="Read later" activeLabel="In reading list" />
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
