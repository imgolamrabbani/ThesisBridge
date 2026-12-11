"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, FileCheck2, FileUp, Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { type Taxonomy } from "@/lib/research";
import {
  allowedAttachmentExtensions,
  attachmentName,
  attachmentTypes,
  fileBucket,
  prepareAttachment,
  readSubmissionForm,
  type EditableSubmission,
} from "@/lib/submission";

type AttachmentProps = { label: string; kind: "pdf" | "dataset"; path?: string | null; externalUrl?: string | null };

function AttachmentInput({ label, kind, path, externalUrl }: AttachmentProps) {
  return (
    <div className="account-attachment">
      <label className="account-field">
        {label} file
        <input type="file" name={`${kind}File`} accept={allowedAttachmentExtensions[kind]} />
        <span className="account-help">
          {kind === "pdf" ? "PDF up to 10 MB." : "CSV, TSV, JSON, or ZIP up to 10 MB."}
        </span>
      </label>
      {path && <>
        <p className="account-attachment-name"><FileCheck2 size={16} aria-hidden="true" /> {attachmentName(path)}</p>
        <label className="account-check"><input type="checkbox" name={`remove-${kind}`} /> Remove the current file</label>
      </>}
      <label className="account-field">
        External {label.toLowerCase()} link <span className="account-optional">Optional</span>
        <input type="url" name={`${kind}Url`} maxLength={2048} placeholder="https://" defaultValue={externalUrl ?? ""} />
      </label>
    </div>
  );
}

export function SubmissionForm({ ownerId, paper, departments, categories, departmentId, institution, authorName }: {
  ownerId: string;
  paper?: EditableSubmission;
  departments: Taxonomy[];
  categories: Taxonomy[];
  departmentId?: string | null;
  institution: string;
  authorName: string;
}) {
  const router = useRouter();
  const savedDraft = useRef(paper ? { id: paper.id, updated_at: paper.updated_at } : null);
  const running = useRef(false);
  const [progress, setProgress] = useState<{ label: string; current: number; total: number } | null>(null);
  const [error, setError] = useState("");
  const [persistedDraft, setPersistedDraft] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (running.current) return;
    setError("");
    running.current = true;

    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const status = submitter?.value === "pending" ? "pending" : "draft";
    const form = new FormData(event.currentTarget);
    const uploaded: string[] = [];
    let storage: ReturnType<ReturnType<typeof createClient>["storage"]["from"]> | undefined;
    let saved = false;

    try {
      const fields = readSubmissionForm(form);
      const files = await Promise.all(attachmentTypes.map(async (kind) => {
        const file = form.get(`${kind}File`);
        return file instanceof File && file.name ? { kind, ...await prepareAttachment(file, kind) } : null;
      }));
      const fileCount = files.filter(Boolean).length;
      const supabase = createClient();
      storage = supabase.storage.from(fileBucket);
      setProgress({ label: "Saving research details…", current: 0, total: fileCount + 2 });

      if (!savedDraft.current) {
        const { data, error } = await supabase.from("research_papers").insert(fields).select("id,updated_at").single();
        if (error || !data) throw new Error("Your draft could not be created. Check the details and try again.");
        savedDraft.current = { id: data.id, updated_at: data.updated_at };
        setPersistedDraft(data.id);
      }

      const draft = savedDraft.current;
      const paths = {
        pdf_path: form.has("remove-pdf") ? null : paper?.pdf_path ?? null,
        dataset_path: form.has("remove-dataset") ? null : paper?.dataset_path ?? null,
      };

      for (const file of files) {
        if (!file) continue;
        const label = file.kind === "pdf" ? "PDF" : "dataset";
        setProgress({ label: `Uploading ${label}…`, current: uploaded.length + 1, total: fileCount + 2 });
        const path = `${ownerId}/${draft.id}/${file.name}`;
        const { error } = await storage.upload(path, file.file, { contentType: file.contentType, upsert: false });
        if (error) throw new Error(`The ${label} upload failed. Check the file and try again.`);
        uploaded.push(path);
        paths[`${file.kind}_path`] = path;
      }

      setProgress({ label: status === "pending" ? "Submitting for review…" : "Saving draft…", current: fileCount + 1, total: fileCount + 2 });
      const { data, error } = await supabase
        .from("research_papers")
        .update({ ...fields, ...paths, status })
        .eq("id", draft.id)
        .eq("owner_id", ownerId)
        .eq("updated_at", draft.updated_at)
        .in("status", ["draft", "rejected"])
        .select("id,updated_at")
        .maybeSingle();

      if (error || !data) throw new Error("Your changes could not be saved. If this record changed in another tab, reload it before trying again.");
      saved = true;
      const detached = [paper?.pdf_path, paper?.dataset_path].filter((path): path is string => Boolean(path) && path !== paths.pdf_path && path !== paths.dataset_path);
      if (detached.length) await storage.remove(detached);

      router.replace(`/dashboard?notice=${status === "pending" ? "submitted" : "draft"}`);
      router.refresh();
    } catch (exception) {
      if (!saved && uploaded.length && storage) await storage.remove(uploaded);
      setError(exception instanceof Error ? exception.message : "The submission could not be saved. Try again.");
      running.current = false;
      setProgress(null);
    }
  }

  return (
    <form className="submission-form" onSubmit={submit}>
      <fieldset className="panel account-section submission-section" disabled={Boolean(progress)}>
        <legend className="visually-hidden">Research details</legend>
        <div className="account-section-head"><h2>Research details</h2></div>
        <div className="account-form-grid">
          <label className="account-field account-wide">Research title
            <input name="title" minLength={5} maxLength={300} required defaultValue={paper?.title ?? ""} />
          </label>
          <label className="account-field">Authors
            <textarea name="authors" rows={3} required defaultValue={paper?.authors.join("\n") ?? authorName} />
            <span className="account-help">Enter one name per line in publication order.</span>
          </label>
          <label className="account-field">Supervisor <span className="account-optional">Optional</span>
            <input name="supervisor" maxLength={150} defaultValue={paper?.supervisor ?? ""} />
          </label>
          <label className="account-field">University
            <input name="university" minLength={2} maxLength={150} required defaultValue={paper?.university ?? institution} />
          </label>
          <label className="account-field">Department
            <select name="department" defaultValue={paper?.department_id ?? departmentId ?? ""} required>
              <option value="">Select a department</option>
              {departments.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="account-field">Research domain
            <select name="category" defaultValue={paper?.category_id ?? ""} required>
              <option value="">Select a research domain</option>
              {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="account-field">Publication year
            <input name="year" type="number" min={1900} max={2100} defaultValue={paper?.publication_year ?? new Date().getFullYear()} required />
          </label>
          <label className="account-field account-wide">Abstract
            <textarea name="abstract" rows={7} minLength={30} maxLength={10000} required defaultValue={paper?.abstract ?? ""} />
            <span className="account-help">Summarize the research question, method, and results where available.</span>
          </label>
          <label className="account-field account-wide">Keywords
            <input name="keywords" required placeholder="e.g., urban flooding, GIS, spatial analysis" defaultValue={paper?.keywords.join(", ") ?? ""} />
            <span className="account-help">Separate keywords with commas.</span>
          </label>
        </div>
      </fieldset>

      <fieldset className="panel account-section submission-section" disabled={Boolean(progress)}>
        <legend className="visually-hidden">Sources and attachments</legend>
        <div className="account-section-head"><h2><FileUp size={20} aria-hidden="true" /> Sources and attachments</h2></div>
        <p className="account-intro">Upload files you have permission to share or link to the original open resource. Uploaded files stay private until the record is approved.</p>
        <div className="account-form-grid">
          <AttachmentInput kind="pdf" label="PDF" path={paper?.pdf_path} externalUrl={paper?.pdf_url} />
          <AttachmentInput kind="dataset" label="Dataset" path={paper?.dataset_path} externalUrl={paper?.dataset_url} />
          <label className="account-field">Original publication link <span className="account-optional">Optional</span>
            <input type="url" name="sourceUrl" maxLength={2048} placeholder="https://" defaultValue={paper?.source_url ?? ""} />
          </label>
          <label className="account-field">DOI <span className="account-optional">Optional</span>
            <input name="doi" maxLength={170} placeholder="10.1234/example" defaultValue={paper?.doi ?? ""} />
          </label>
        </div>
      </fieldset>

      {progress && <div className="account-progress" role="status">
        <span>{progress.label}</span>
        <progress aria-label="Submission progress" max={progress.total} value={progress.current} />
      </div>}
      {error && <div role="alert" className="account-alert">
        <p>{error}</p>
        {persistedDraft && <p>A draft was created. <Link href={`/submit/${persistedDraft}`}>Open the saved draft</Link>.</p>}
      </div>}
      <div className="account-buttons submission-buttons">
        <button className="button button-secondary" type="submit" name="intent" value="draft" disabled={Boolean(progress)}><Save size={17} aria-hidden="true" /> Save draft</button>
        <button className="button button-primary" type="submit" name="intent" value="pending" disabled={Boolean(progress)}>Submit for review <ArrowRight size={17} aria-hidden="true" /></button>
      </div>
    </form>
  );
}
