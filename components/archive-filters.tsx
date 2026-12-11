"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";

export function ArchiveFilters({ children, activeCount }: { children: ReactNode; activeCount: number }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="archive-filters" data-open={open || undefined}>
      <button className="button button-secondary filters-toggle" type="button" aria-expanded={open} aria-controls="archive-filter-controls" onClick={() => setOpen(!open)}>
        <SlidersHorizontal size={16} aria-hidden="true" />
        Filters{activeCount > 0 ? ` (${activeCount})` : ""}
        <ChevronDown size={15} aria-hidden="true" />
      </button>
      <div className="archive-controls" id="archive-filter-controls">{children}</div>
    </div>
  );
}
