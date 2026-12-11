# ResearchHub project plan

ResearchHub will centralize discoverable thesis metadata, student submissions, and staff review in one Next.js and Supabase application.

| Milestone | Acceptance | Status |
| --- | --- | --- |
| Infrastructure and scope | Identify workspace, deployment target, and database access | Hosted Supabase reachable. SQL Editor requires owner sign-in. Private GitHub target created |
| Foundation | Next.js starts with documented environment variables and a reproducible schema | Implemented and built |
| Discovery | Public search, filters, pagination, record details, and similarity use Supabase data | Seeded browser scenarios passed |
| Submission and review | Authenticated students can submit and save papers. Authorized reviewers can publish or reject | Full account and review browser workflows passed on isolated Supabase |
| Catalog | Verified records where the institution is known. Labeled demonstration data otherwise | 24 labeled synthetic records. Institution unspecified |
| Validation | Build, lint, types, browser workflows, and database authorization checks are recorded | Build, lint, types, SQL, public and account browser tests completed locally |
| Release and handoff | Live smoke test or specific deployment blockers, plus submission documentation | Private GitHub source pushed. Vercel production deploy and browser smoke passed. Hosted SQL setup awaits owner access |

An institution name and any repository affiliation must come from supplied evidence. The archive initially uses configurable branding and visibly labeled demonstration data.
