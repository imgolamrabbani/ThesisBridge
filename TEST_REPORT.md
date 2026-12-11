# ResearchHub test report

## RUET catalog expansion

The expanded catalog was tested on local Supabase. It added 30 records and refreshed seven publication or PDF links, bringing the local verified count to 66. A repeat inserted and updated zero rows. The Node.js 22 production build, lint, TypeScript, and 10 configured discovery browser tests passed. Chrome checked the official RUET emblem and university name at desktop and mobile widths, the work-level publisher and PDF links for BengaliNet, and the verification-only link for the Lingkon thesis. Three targeted Vercel browser checks passed for route entry, logo rendering, and graceful handling of the missing hosted catalog. Hosted Supabase still reported that the archive function was absent.

## Workspace redesign and RUET collection

- The Node.js 22 production build, lint, and TypeScript checks passed.
- The real local Supabase browser suite passed 15 checks for discovery, authentication, bookmarks, uploads, review, downloads, and RUET source provenance. The final discovery rerun passed all eight configured checks after the last visual refinement. The missing-schema test passed separately and verified that retry preserves the search and year.
- The database verification script passed 35 assertions against disposable PostgreSQL. The existing Auth and Storage policy definitions are unchanged.
- The local RUET import inserted 36 source-verified rows. An immediate repeat inserted zero. The generated CSV, JSON, and source index agreed on IDs and provenance.
- Chrome captured the repository, a verified RUET record, and Topic Explorer at 1440, 1280, 768, and 390 px in two visual review rounds. The final pages showed no horizontal overflow or uncaught exceptions. [Design review](docs/DESIGN_REVIEW.md)

The redesigned source commit `ba3f2d8` is ready on Vercel. Eight production smoke checks passed for repository and account entry, navigation, mobile forms, invalid login, missing record handling, and a retry that retains filters. Eight checks that require a seeded catalog or disposable accounts were skipped in the hosted run. The hosted Supabase API still reports that the archive RPC is missing. The 36-record import was verified on the local stack. [Vercel site](https://thesisbridge-omega.vercel.app/)

The baseline results below concern the initial deployment.

## Automated checks

| Check | Environment | Result |
| --- | --- | --- |
| Production build | Next.js production build, Node.js 22 | Passed |
| Lint and TypeScript | ESLint and TypeScript | Passed |
| Schema, seed, permissions, and queries | Disposable PostgreSQL 14 with Supabase-shaped Auth and Storage schemas | 35 assertions passed |
| Public and mobile browser smoke | Chrome against local Next.js using the hosted project before schema installation | 5 passed |
| Account entry browser smoke | Chrome against local Next.js with hosted Supabase Auth | 3 passed |
| Seeded discovery | Chrome, Next.js, local Supabase Auth, PostgREST, and PostgreSQL 17.12 | 7 passed |
| Account, attachments, and review | Chrome, Next.js, local Supabase Auth, PostgREST, Storage, PostgreSQL 17.12, and Mailpit | 7 passed |
| Production browser smoke | Chrome against the public Vercel deployment and hosted Supabase Auth | 8 passed, 7 require configured catalog or disposable account access |
| Production dependency audit | `npm audit --omit=dev` | 0 reported vulnerabilities |

The PostgreSQL suite ran setup and seed twice and verified counts, search, filters, pagination, topic matching, profile provisioning, restrictions on role changes, student ownership, private reads, attachment policy, admin approval and rejection, feedback, bookmarks, and draft deletion. The Auth and Storage schemas used by the SQL suite are fixtures for exercising database policies. The browser smoke exercised the real hosted invalid-password response, guest redirects, authentication pages, mobile layouts at 360 and 390 pixels, site navigation, graceful missing-record responses, and catalog error paths.

The seeded discovery run also covered the home page totals and featured records, text retrieval, department/domain/year filters, pagination, research details, citation copying, scored topic matches, and an unrelated idea. Real Auth, PostgreSQL, PostgREST, and Storage backed these requests.

The local account run covered registration, profile persistence, valid and invalid login, session retention, logout, protected pages, email password reset using Mailpit, editable drafts, both PDF and CSV upload, rejection of an invalid PDF, cross-user denial, pending review, approval, rejection with student feedback, draft/rejected deletion, private and public download boundaries, and adding/removing bookmarks. The full account flow used isolated disposable accounts. A separate browser check added, renamed, and removed an unused department as an administrator and exercised both workspaces at 360 pixels. The production email provider has its own verification step.

## Reproduce the checks

Run `npm run lint`, `npm run typecheck`, and `npm run build`. Run `scripts/verify-database.sh` with PostgreSQL tools on `PATH`. To run browser specs, start a local app instance, install the Playwright browser with `npx playwright install chromium` or set `PLAYWRIGHT_BROWSER_CHANNEL=chrome` when Chrome is installed.

```sh
TEST_BASE_URL=http://localhost:3000 npm run test:e2e
```

Set `TEST_DATABASE_READY=1` for the seeded data scenarios. Set `TEST_DATABASE_UNAVAILABLE=1` only for the missing-schema fallback scenario. Supply disposable test accounts through the `TEST_STUDENT_*`, `TEST_OTHER_STUDENT_*`, and `TEST_ADMIN_*` variables used by the account spec. Enable `TEST_DISPOSABLE_AUTH=1` only on an isolated local Auth instance. Set `TEST_MAILPIT_URL` to exercise local email and password recovery.

## Hosted verification

Vercel reported the production deployment ready. Chrome smoke confirmed that the public home, repository, explorer, about and authentication routes render, guest protection redirects, invalid login receives feedback from the real hosted Auth service, invalid record IDs return HTTP 404, and the missing-schema error states render. HTTP responses advertised frame and content-type protections. [Production deployment](https://thesisbridge-omega.vercel.app/)

On 11 December 2026, the public Supabase API reported 66 approved and verified records across 12 departments. All 66 IDs appeared across eight pages on [the additional production domain](https://thesisbridge-ruet.vercel.app/). Chrome passed the RUET branding and BengaliNet search, article, PDF link and thesis evidence checks. The original domain timed out on the test network. Successful hosted sign-in, sign-up and email delivery, review actions, and attachment delivery remain untested. They passed on the isolated local stack with its configured users and mail capture.

All 66 production detail pages matched the expected publication and PDF link checks. Of 56 external URLs, 32 returned HTTP 200, 20 returned HTTP 403 and four returned HTTP 202. External access for the latter 24 remains unconfirmed.
