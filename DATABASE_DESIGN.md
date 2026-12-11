# Database design

ResearchHub uses Supabase PostgreSQL for research metadata, moderation, and student activity. Supabase Auth maintains identity and credentials. Supabase Storage holds file bytes in the private `research-files` bucket.

## Entity relationships

```mermaid
erDiagram
    AUTH_USERS ||--o| PROFILES : has
    DEPARTMENTS o|--o{ PROFILES : groups
    PROFILES o|--o{ RESEARCH_PAPERS : submits
    DEPARTMENTS ||--o{ RESEARCH_PAPERS : classifies
    RESEARCH_CATEGORIES ||--o{ RESEARCH_PAPERS : describes
    PROFILES ||--o{ BOOKMARKS : saves
    RESEARCH_PAPERS ||--o{ BOOKMARKS : receives
    RESEARCH_PAPERS ||--o{ SUBMISSION_REVIEWS : receives
    PROFILES o|--o{ SUBMISSION_REVIEWS : decides
    RESEARCH_PAPERS ||..o{ STORAGE_OBJECTS : owns_namespace

    PROFILES {
      uuid id PK, FK
      text display_name
      text role
      uuid department_id FK
    }
    DEPARTMENTS {
      uuid id PK
      text name
      text slug UK
    }
    RESEARCH_CATEGORIES {
      uuid id PK
      text name
      text slug UK
    }
    RESEARCH_PAPERS {
      uuid id PK
      uuid owner_id FK
      uuid department_id FK
      uuid category_id FK
      text title
      text_arr authors
      text_arr keywords
      integer publication_year
      text status
      text verification_status
      timestamptz updated_at
      timestamptz published_at
      text pdf_path
      text dataset_path
    }
    BOOKMARKS {
      uuid user_id PK, FK
      uuid paper_id PK, FK
      timestamptz created_at
    }
    SUBMISSION_REVIEWS {
      uuid id PK
      uuid paper_id FK
      uuid reviewer_id FK
      text status
      text feedback
      timestamptz created_at
    }
    STORAGE_OBJECTS {
      uuid id PK
      text bucket_id
      text name
      jsonb metadata
    }
```

Departments and research categories are shared records with unique slugs. Bookmarks model the many-to-many relationship between profiles and papers. Reviews keep the history of individual moderation decisions. Authors and keywords belong to one record and are stored as text arrays. This preserves author order and lets one update replace all metadata atomically. Contributor identity and cross-paper author authority records are outside the MVP scope.

The Storage relationship is enforced by access policies and attachment checks on the object path. A record can reference one PDF and one dataset in Storage and can also store external HTTP or HTTPS links. The two upload slots keep the common submission flow and deletion process predictable.

## Record lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Draft : Save edits
    Draft --> Pending : Submit
    Pending --> Approved : Administrator approves
    Pending --> Rejected : Administrator rejects with feedback
    Rejected --> Draft : Save revision
    Rejected --> Pending : Resubmit
    Draft --> [*] : Owner deletes after file cleanup
    Rejected --> [*] : Owner deletes after file cleanup
```

The signup trigger creates a student profile using safe display metadata from Supabase Auth. Database administrators assign the `admin` role. Students own records created in their sessions. Imported records may have a null owner so the collection remains independent of demo accounts. Publication records a timestamp and makes the approved metadata and attached files public. Approval, rejection, and the corresponding review row commit in one transaction. A second review request after a decision finds no pending row.

The verification marker records provenance independently from workflow state. `submitted` denotes student-submitted metadata, `verified` requires a source URL and is assigned by a trusted importer, and `synthetic` identifies demonstration metadata. The seed adds 24 synthetic papers from eight departments. The archive counts live rows, including synthetic content where applicable.

## Access control

| Resource | Read access | Write access |
| --- | --- | --- |
| Departments and categories | Public | Administrators manage taxonomy, subject to references from existing papers |
| Profiles | Account owner | Account owner may change display name and department. The role field requires trusted database privileges |
| Research papers | Public when approved. Owners and administrators also see unpublished records | Owners create drafts, edit or resubmit drafts and rejected records, and delete eligible records after file cleanup. Administrators decide pending records via `review_submission` |
| Bookmarks | Account owner | Account owner can add and remove bookmarks to approved records |
| Review history | Submission owner and administrators | `review_submission` records decisions after checking the administrator role |
| Stored research files | Owner and administrators. Public users can read the attached objects of approved records | Owners may upload in editable states and delete detached objects. Existing files are replaced through a new path |

Row-level security is enabled on all six application tables. Column grants make owner, role, provenance and publication timestamps server-managed within their respective workflows. Security definer functions use an empty search path and schema-qualified relations. Public query functions use the caller’s role, so search and statistics obey the same visibility rules as direct reads.

A file lives under `<user-uuid>/<paper-uuid>/<unique-filename>`. The bucket limits each object to 10 MiB and allowlists the MIME types for PDF, CSV, TSV, JSON, and ZIP. Attachment checks verify a stored object in the submission folder with the matching extension and recorded MIME type. The browser checks the PDF and ZIP headers before upload. This MVP performs format checks and uses authorized downloads. It has no malware scanning service. [Supabase Storage access control](https://supabase.com/docs/guides/storage/security/access-control) · [Supabase Storage bucket limits](https://supabase.com/docs/guides/storage/buckets/fundamentals)

The client keeps the prior `updated_at` value to protect edits from concurrent changes. On replacement, it uploads to a new path, updates the record, and removes the detached path. On deletion, it clears references, removes objects through Storage, and deletes the metadata row. The database blocks removal of a referenced object and deletion of a paper with objects left in its folder. Storage policy checks take a lock on the owning paper during object mutations to coordinate with file replacement and workflow changes.

## Search indexes and similarity

A stored full-text document gives greatest weight to titles and keywords, then author and supervisor names, then the abstract. A GIN index supports text search. A second GIN index with `pg_trgm` supports substring matches. Other indexes support department and category filters, the owner dashboard, review queues, and primary relationships.

The Topic Explorer normalizes case and punctuation before comparing the proposed text with approved records. Its score combines title trigrams, approximate abstract phrase matching, and overlapping keyword phrases. Matches below the minimum score are omitted. Scores within the current catalog are approximate and cannot establish plagiarism or novelty.

## Reproducibility and verification

Apply [setup.sql](supabase/setup.sql) and then [seed.sql](supabase/seed.sql) in a Supabase project. The setup creates the PostgreSQL objects and configures Auth and Storage integration. The seed inserts by unique taxonomy slug and a deterministic paper ID, so repeating the import preserves existing rows.

Run the local checks with `scripts/verify-database.sh` using a complete PostgreSQL installation with `initdb`, `pg_ctl`, and the `pg_trgm` extension on the same installation path. The script creates and cleans up a temporary database cluster. On a Mac with Homebrew PostgreSQL 14, select the installation with `PATH="$(brew --prefix postgresql@14)/bin:$PATH" scripts/verify-database.sh`.

The local PostgreSQL 14 run reapplied both scripts and passed 35 assertions. It exercised archive search, filtering, pagination, topic matching, profile isolation, draft editing, role enforcement, approval and rejection, bookmarks, and attachment visibility and cleanup. The harness uses minimal Auth and Storage database fixtures. Hosted authentication email, file transport, and signed link delivery require end-to-end testing with the configured Supabase project.
