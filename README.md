# ResearchHub

ResearchHub is a university research and thesis repository. Students can find previous research, compare a proposed topic with the archive, save records, and submit their own work for review. Reviewers publish approved records and return feedback on rejected submissions.

The [Vercel deployment](https://thesisbridge-omega.vercel.app/) is reachable. The hosted catalog requires the Supabase setup listed in the [deployment guide](DEPLOYMENT_GUIDE.md).

## Run locally

Use Node.js 22 or 24, npm, and a Supabase project.

1. In the project's **SQL Editor**, run [supabase/setup.sql](supabase/setup.sql). Then run [supabase/seed.sql](supabase/seed.sql) to load the demonstration catalog.
2. Copy `.env.example` to `.env.local`. Set the project URL and publishable key. Optionally set the site name and university name. Set `NEXT_PUBLIC_SITE_URL` to your application origin when testing confirmation and recovery links.
3. Run `npm ci`, then `npm run dev`. Open [http://localhost:3000](http://localhost:3000).
4. Before testing email or admin flows, configure Supabase Auth and create a reviewer using the [deployment guide](DEPLOYMENT_GUIDE.md).

The archive comes with 24 synthetic research records from 2022–2026, spanning eight departments. The app labels these records as demonstrations. The target institution was unspecified, so no target-university research records are included.

The application uses Next.js App Router, React, TypeScript, shared responsive CSS, and Supabase Auth, PostgreSQL, and Storage. PostgreSQL performs full-text retrieval and ranks related topics using title, abstract, and keyword overlap. Postgres row-level policies control which users can read, edit, and review records, and signed URLs limit file access by time.

## Verification

```sh
npm run lint
npm run typecheck
npm run build
scripts/verify-database.sh
```

The standalone PostgreSQL checks require PostgreSQL command-line tools on `PATH`, including `initdb` and `pg_ctl`. The script creates a temporary instance. To run browser checks, start the app and set `TEST_BASE_URL`, then run `npm run test:e2e`. See the [test report](TEST_REPORT.md) for database and browser test modes and results.

## Project documents

| Document | Contents |
| --- | --- |
| [Project plan](PROJECT_PLAN.md) | Milestones and release status |
| [Research findings](RESEARCH_FINDINGS.md) | Benchmark repositories, indexes, and seed provenance |
| [Software requirements](SOFTWARE_REQUIREMENTS.md) | Roles, user stories, requirements, and acceptance criteria |
| [System architecture](SYSTEM_ARCHITECTURE.md) | Service boundaries and workflow diagrams |
| [Database design](DATABASE_DESIGN.md) | Tables, policies, storage, and ER diagram |
| [API documentation](API_DOCUMENTATION.md) | Routes, database operations, and RPCs |
| [Test report](TEST_REPORT.md) | Executed checks and verification gaps |
| [Deployment guide](DEPLOYMENT_GUIDE.md) | Supabase and Vercel setup and reviewer provisioning |
| [User manual](USER_MANUAL.md) | Browse, explore, submit, and review |
| [Academic project report](PROJECT_REPORT.md) | Rationale, implementation, limitations, and five-minute demo |

The fictional library cover was generated with the built-in ImageGen tool and saved as [public/library.webp](public/library.webp).

<details>
<summary>Image generation prompt</summary>

> Use case: photorealistic-natural. Cover photograph for a modern academic thesis repository website. Quiet, empty university library reading room, viewed diagonally across a warm oak study table. Architectural early-twentieth-century dark walnut bookcases with books, tall arched multi-pane windows, soft warm afternoon daylight on the right, subtle dust and authentic editorial film grain. No people, no legible writing, no campus signs, no logos, no overlays, no watermarks. Rich dark green shadows with muted olive, warm bronze, and honey paper tones. Calm, sophisticated institutional editorial photography, realistic architectural detail. Rectangle landscape 3:2 framing, focal tall windows and reading room on right and center, suitable for cropping to tall landscape near square.

</details>
