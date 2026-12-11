# ResearchHub test report

## Automated checks

| Check | Environment | Result |
| --- | --- | --- |
| Production build | Next.js production build, Node.js 22 | Passed |
| Lint and TypeScript | ESLint and TypeScript | Passed |
| Schema, seed, permissions, and queries | Disposable PostgreSQL 14 with Supabase-shaped Auth and Storage schemas | 35 assertions passed |
| Public and mobile browser smoke | Chrome against local Next.js using the hosted project before schema installation | 5 passed |
| Account entry browser smoke | Chrome against local Next.js with hosted Supabase Auth | 3 passed |

The PostgreSQL suite ran setup and seed twice and verified counts, search, filters, pagination, topic matching, profile provisioning, restrictions on role changes, student ownership, private reads, attachment policy, admin approval and rejection, feedback, bookmarks, and draft deletion. The Auth and Storage schemas used by the SQL suite are fixtures for exercising database policies. The browser smoke exercised the real hosted invalid-password response, guest redirects, authentication pages, mobile layouts at 360 and 390 pixels, site navigation, graceful missing-record responses, and catalog error paths.

## Reproduce the checks

Run `npm run lint`, `npm run typecheck`, and `npm run build`. Run `scripts/verify-database.sh` with PostgreSQL tools on `PATH`. To run browser specs, start a local app instance, install the Playwright browser with `npx playwright install chromium` or set `PLAYWRIGHT_BROWSER_CHANNEL=chrome` when Chrome is installed.

```sh
TEST_BASE_URL=http://localhost:3000 npm run test:e2e
```

Set `TEST_DATABASE_READY=1` for the seeded data scenarios. Set `TEST_DATABASE_UNAVAILABLE=1` only for the missing-schema fallback scenario. Supply disposable test accounts through the `TEST_STUDENT_*`, `TEST_OTHER_*`, and `TEST_ADMIN_*` variables used by the account spec. Enable `TEST_DISPOSABLE_AUTH=1` only on an isolated local Auth instance. Set `TEST_MAILPIT_URL` to exercise local email and password recovery.

## Hosted verification

The hosted Auth endpoint accepted the configured publishable key. The hosted database did not have the ResearchHub schema at the time of the smoke test. The production URL and hosted registration, recovery, file transfers, and role workflows require a completed Supabase setup and a deployment smoke test.
