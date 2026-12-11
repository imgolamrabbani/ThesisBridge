# Software requirements specification

## Purpose and scope

ResearchHub is a university thesis and research repository. It gives students one place to explore previous work, compare a proposed topic with local records, and submit research for review. It gives reviewers a queue and a record of decisions.

The MVP serves a single configurable institution. Anonymous readers can discover published research. Signed-in students and graduates can submit and save research. Faculty and administrators who are assigned the administrator role can make publication decisions. The application uses Supabase Auth, PostgreSQL, and Storage and is packaged for Vercel.

## Stakeholders and roles

| Stakeholder | Goal | Application role |
| --- | --- | --- |
| Undergraduate or final-year student | Find prior research and feasible directions, then submit a thesis | Visitor or student |
| Graduate or researcher | Find and cite past work, revisit saved records, or contribute research | Visitor or student |
| Faculty member or supervisor | Find research by discipline or advisor and review work if assigned | Visitor, student, or designated administrator |
| Repository administrator | Review submissions, provide feedback, and maintain the collection | Administrator |
| Project operator | Configure the institution, apply SQL, and assign administrator roles | Supabase project owner |

A faculty title carries no automatic administrator assignment. The project owner grants the role through trusted Supabase administration.

## Functional requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| FR-01 | Present a public landing page and an About page | Readers can start a search, open featured and recent research, browse departments and domains, and find topic exploration and submission guidance. Counts come from approved records visible to the public. |
| FR-02 | Provide searchable research browsing | A query can find visible records by title, abstract, author, supervisor, or keyword. Users can combine department, year, and domain filters, change sort order, and navigate pages. Signed-in users can also filter their visible records by status. |
| FR-03 | Show research details and citations | A record shows author order, affiliation, year, abstract, keywords, domain, and available source details. Available PDF, dataset, DOI, or source links open the corresponding resource. A reader can copy a citation. |
| FR-04 | Match proposed thesis topics | A reader can enter a title or idea and receive approved records with scores, matching keywords where available, publication years, domains, and record links. An empty result is explained. Scores are approximate textual matches. |
| FR-05 | Manage the email-based account lifecycle | A user can register, sign in, sign out, and retain a session across navigation. Invalid credentials show an actionable error. The signed-out user is redirected from the workspace. Email confirmation and recovery work when the deployment’s Supabase Auth email settings support them. |
| FR-06 | Provide a personal workspace | A signed-in user can edit display name and department, see owned submissions by status, read available rejection feedback, and revisit saved research. |
| FR-07 | Submit and revise research | A user provides title, ordered authors, university, department, year, abstract, keywords, and domain. Optional fields include a supervisor, external links, and DOI. Users can save a draft, send work for review, or edit and delete their own drafts and rejected items. |
| FR-08 | Attach and retrieve research files | The form accepts a PDF and one dataset in CSV, TSV, JSON, or ZIP format, up to 10 MiB each, or external resource links. It shows upload stages and reports failures. An uploaded file follows the visibility of its parent record. |
| FR-09 | Manage bookmarks | Signed-in users can save and remove approved records without affecting another account’s bookmarks. |
| FR-10 | Review submissions | An administrator can inspect pending, approved, and rejected items, open submitted attachments, approve a pending item for publication, or reject a pending item with feedback. The system records the reviewer, result, and timestamp in the review history. |
| FR-11 | Configure collection taxonomies and identity | The deployment operator can set the application name and institution. An administrator can add and rename departments and domains and delete entries that have no references. |
| FR-12 | Display record provenance | Synthetic records are visibly marked. Reviewer approval controls repository visibility. A source-verified record requires a recorded source. |

## User stories

| User story | Demonstration |
| --- | --- |
| As a student choosing a thesis, I want to explore work related to my idea so I can refine my reading list. | Enter a proposed drainage topic in Topic Explorer, open a match, and look at its domain and keywords. |
| As a researcher, I want to review work in a specific area, then preserve the citation. | Filter by a domain and publication year, open a record, and copy its citation. |
| As a contributor, I want to save unfinished work and understand the review outcome. | Save a draft, attach a resource, submit it, then open the submission and read reviewer feedback if rejected. |
| As an administrator, I want to review pending work before it appears publicly. | Reject one submission with feedback and approve another, then check public visibility from a signed-out session. |

## Non-functional requirements

| ID | Requirement | Verification approach |
| --- | --- | --- |
| NFR-01 | Enforce role and record ownership at the data layer. Use the project’s publishable key and user sessions. | Review PostgreSQL grants, Row Level Security, and the administrative review function. Exercise the same routes with anonymous, student, and administrator accounts. |
| NFR-02 | Keep unpublished records and attachments private. | Check visibility as the owner, administrator, and an unrelated reader. Verify public access after approval. |
| NFR-03 | Keep common search and list operations practical on free-tier infrastructure. | Use SQL pagination and indexed metadata. Topic scoring runs on PostgreSQL without an external model service. |
| NFR-04 | Support keyboard navigation and responsive layouts. | Check page navigation, form labels, visible focus, status feedback, keyboard-only use, and mobile and desktop widths. |
| NFR-05 | Surface errors and preserve recoverable work. | Check invalid field and attachment handling, stale edits, and failed uploads. Preserve a valid draft when submission cannot finish. |
| NFR-06 | Make deployment reproducible. | Install with the package lock, set environment variables, apply versioned SQL, import seed data, and run the lint, type, build, and workflow checks available for the environment. |

## Scope boundaries

The project covers metadata discovery, a single-institution contribution and review workflow, and optional file access. Institution-wide identity federation, formal embargo management, DOI minting, OCR and PDF full-text indexing, large-file preservation, and automated originality assessment are outside the MVP. Production use depends on the institution’s publication permissions, privacy rules, data retention, and account policies.

The [test report](TEST_REPORT.md) records which acceptance criteria were exercised. The [deployment guide](DEPLOYMENT_GUIDE.md) covers environment configuration and hosted prerequisites.
