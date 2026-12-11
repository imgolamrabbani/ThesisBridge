# API documentation

ResearchHub uses Supabase Auth, PostgreSQL through PostgREST, and Supabase Storage. Next.js server actions handle sessions and form interactions. The standard Supabase JavaScript client calls the resources below with the configured publishable key and the current user session when available. The public research archive can be read anonymously. Row-level security evaluates any user-specific access.

## Application route handlers

| Method and path | Purpose | Result |
| --- | --- | --- |
| `GET /auth/callback` | Exchange the Auth email-flow `code` for a session. Optional `next` selects an allowed application destination | `303` to the destination or an invalid-link sign-in page |
| `GET /auth/confirm` | Verify `token_hash` with `type` equal to `email`, `signup`, or `recovery` | `303` to the application, password reset, or sign-in with feedback |
| `GET /research/{id}/files/{kind}` | Download an authorized stored resource. Use a UUID paper identifier and `pdf` or `dataset` | `307` to a 60-second download URL, or `404` when the file is unavailable to the caller |

The download route applies `Cache-Control: private, no-store` and resolves the stored path from the visible record. Clients request a file kind, so there is no client-selected storage path in this endpoint. [Supabase signed download URLs](https://supabase.com/docs/reference/javascript/file-buckets-createsignedurl)

## Auth

| Flow | Supabase JavaScript method |
| --- | --- |
| Email registration | `signUp` with email, password, and optional `display_name` in user metadata |
| Password sign-in | `signInWithPassword` |
| Send password reset email | `resetPasswordForEmail` with a configured callback |
| Set a new password | `updateUser` using the recovery session |
| Sign out of the current session | `signOut` with local scope |

Configure Auth email delivery and allowed callback URLs as described in [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md). Project administrators assign roles by updating the corresponding profile through trusted SQL.

## PostgREST tables

Each path is relative to `/rest/v1` on the Supabase project URL. The JavaScript client uses `from(tableName)` for the same operations.

| Resource | Methods used | Notes |
| --- | --- | --- |
| `/research_papers` | GET, POST, PATCH, DELETE | Detail reads can join `departments(name)` and `research_categories(name)`. For writes, create a draft first and update using its ID and prior `updated_at`. Only an owner’s draft or rejected record can be edited or deleted |
| `/departments`, `/research_categories` | GET, POST, PATCH, DELETE | Public reads supply filter options. Administrators manage labels and slugs. A taxonomy row referenced by a paper cannot be deleted |
| `/profiles` | GET, PATCH | Users read their own profile and may update `display_name` and `department_id` |
| `/bookmarks` | GET, POST, DELETE | Use `paper_id` to save an approved paper and add `user_id` when filtering owned bookmarks. The composite key makes repeated saves safe with ignore-on-conflict semantics |
| `/submission_reviews` | GET | Submission owners and administrators can read relevant review history. Use the review RPC to record a decision |

## PostgreSQL RPCs

Call these with `supabase.rpc(functionName, arguments)` or `POST /rest/v1/rpc/{functionName}`.

| Function | Parameters | Result |
| --- | --- | --- |
| `archive_stats` | None | One row with `approved_count`, `source_verified_count`, `department_count`, and `dataset_count` |
| `popular_categories` | `p_limit` defaults to 6 and is capped at 25 | Rows with category `id`, `name`, `slug`, and approved `paper_count` |
| `research_years` | None | Distinct `publication_year` rows in descending order, with visibility determined by the caller |
| `search_research` | Optional query, filters, sort, limit and offset as described below | Visible paper rows with `department_name`, `category_name`, and `total_count` per result |
| `similar_research` | `p_idea` text, `p_limit` default 6 and capped at 25, optional `p_exclude_id` | Approved matches with `paper_id`, `title`, `publication_year`, `category_name`, `score`, `matching_keywords`, and `verification_status` |
| `review_submission` | `p_paper_id` UUID, `p_status` of `approved` or `rejected`, optional `p_feedback` required when rejecting | Empty success response. Changes a pending paper and inserts a review atomically |

### Search request

```ts
const { data, error } = await supabase.rpc("search_research", {
  p_query: "campus drainage",
  p_department_id: null,
  p_category_id: null,
  p_year: null,
  p_status: "approved",
  p_sort: "relevance",
  p_limit: 9,
  p_offset: 0,
});
```

`p_query` matches title, authors, supervisor, keywords, and abstract. `p_department_id` and `p_category_id` accept taxonomy UUIDs. Use `p_year` for a publication year and `p_status` to request `approved`, `draft`, `pending`, or `rejected`. Passing `all` requests every record visible under row-level security. Sorts are `recent`, `oldest`, `relevance`, and `title`. The RPC defaults to 12 rows with offset zero and allows up to 100 rows per call. The repository displays nine rows per page. If a page is empty, the function returns no rows and there is no `total_count` value in that result.

A topic match score ranges from 0 to 100 and reflects textual similarity within approved repository records. The `p_exclude_id` option removes the current paper from related-record results. `review_submission` returns SQLSTATE `42501` for unauthorized callers, `22023` for an invalid decision or missing rejection feedback, and `P0002` when the target is missing or has already left the pending state.

## Storage

Uploads use `supabase.storage.from("research-files").upload(path, file, { contentType, upsert: false })`. The path format is `<user-uuid>/<paper-uuid>/<unique-filename>`. Start with a saved draft and use the supported file extension and matching MIME type. The app uploads PDF, CSV, TSV, JSON, or ZIP files up to 10 MiB. Update the paper with its new `pdf_path` or `dataset_path` after upload succeeds. [Supabase standard uploads](https://supabase.com/docs/guides/storage/uploads/standard-uploads)

Replace a file by uploading it to a fresh path, binding it to the paper, then removing the detached object through the Storage API. Delete the paper only after clearing its attachment paths and deleting remaining objects in its folder. External resource links are stored on the research record and opened from the research detail page.
