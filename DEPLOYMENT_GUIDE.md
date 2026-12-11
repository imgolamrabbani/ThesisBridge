# Deployment guide

The RUET branding, publication-link update, and expanded catalog frontend from source commit `9d28cae` are live on the existing Vercel project. It was deployed directly because the Vercel GitHub app could not read the private repository. Vercel already has the Supabase URL, publishable key, and production origin. [Public archive](https://thesisbridge-ruet.vercel.app/) · [ThesisBridge repository](https://github.com/imgolamrabbani/ThesisBridge)

The hosted project already contains all 66 dated RUET records. The setup steps below are for a fresh project. The additional production domain serves the same deployment as thesisbridge-omega.vercel.app, which timed out on the test network. The authentication origin was left unchanged. [ThesisBridge SQL Editor](https://supabase.com/dashboard/project/vnpqefycvccwmvpyjnls/sql/new)

## Install the Supabase schema

1. Open your Supabase project's **SQL Editor**. Run [supabase/setup.sql](supabase/setup.sql) as the project owner. It creates catalog tables, profile provisioning, search and review functions, RLS, and the private `research-files` bucket.
2. Run [supabase/ruet-research-seed.sql](supabase/ruet-research-seed.sql). It inserts the verified RUET records that have a documented publication or completion year, preserving existing rows. The separate [demo seed](supabase/seed.sql) is useful for a local test catalog.
3. Run the query below in the SQL Editor. A fresh database seeded with the RUET import has 66 approved, source-verified records. The research report describes why verified undated records stay in the export.

```sql
select * from public.archive_stats();
```

Do not use a service-role key or database password as a Vercel public variable. The supplied publishable key is the intended application credential. Keep `.env.local` out of version control.

## Connect future deployments to GitHub

1. To connect future pushes to deployment, grant the Vercel GitHub app access to the private **ThesisBridge** repository. In the existing Vercel project, open **Settings → Git** and connect that repository. The project uses **Next.js**, Node.js 22, the repository root, and `npm ci`.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in **Settings → Environment Variables**. Apply them to Production and any Preview environment you intend to use. Add `NEXT_PUBLIC_SITE_NAME` and `NEXT_PUBLIC_UNIVERSITY_NAME` as needed. The defaults are ResearchHub and Rajshahi University of Engineering & Technology.
3. Set `NEXT_PUBLIC_SITE_URL` to the canonical production origin, without a path. Use the corresponding preview origin for any dedicated preview that sends auth emails. With no override, the app uses Vercel's deployment host variables or `http://localhost:3000`.
4. Deploy or redeploy after environment changes. Check the deployment is **Ready**, open its canonical HTTPS URL, and walk through the checklist below.

## Configure Supabase Auth

In **Authentication → URL Configuration**, set **Site URL** to the canonical production HTTPS origin. Add the exact callback URLs for each site you test. The app uses the PKCE callback by default.

```text
https://thesisbridge-omega.vercel.app/auth/callback?next=%2Fdashboard
https://thesisbridge-omega.vercel.app/auth/callback?next=%2Freset-password
http://localhost:3000/auth/callback?next=%2Fdashboard
http://localhost:3000/auth/callback?next=%2Freset-password
```

Registration can also return to an internal ResearchHub page, such as a record where the user chose to sign in. If enabling those destinations, add an appropriately narrow Supabase wildcard for the same callback path and origin. For example, `https://thesisbridge-omega.vercel.app/auth/callback?next=**`. Keep production and local redirect entries separate. Use the local test origin (matching hostname and port exactly) for a different local configuration.

The default email flow uses Supabase's confirmation URL and the browser that initiated the request. For a token-hash flow from another device, see [API documentation](API_DOCUMENTATION.md) for `/auth/confirm` and customize the email templates. Hosted email delivery and rate limits depend on the Auth project's setup. For a demo with pre-confirmed test accounts, create them in the dashboard as an owner or confirm using email before the demo. Check the current default email limits and recipient restrictions. [Supabase Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls) · [Supabase Custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp)

## Create a secure demo reviewer

1. Register a dedicated demo user through the portal and verify the email. Alternatively, create the user through **Authentication → Users** as an owner.
2. In **Authentication → Users**, copy the UUID of that exact verified account. In **SQL Editor**, replace the placeholder in the following statement and execute it as the project owner.

```sql
update public.profiles
set role = 'admin'
where id = '<confirmed-demo-account-uuid>'::uuid
returning id, role;
```

3. Confirm exactly one row returned. Sign in as that account, open **Dashboard → Admin dashboard**, and check `/admin` opens. Use a separate student account for submission. Keep demo credentials in your password manager.
4. After the demo, you can change the demo user's role back to `student` through the SQL Editor.

## Production smoke test

- The repository opens on the home route. Search and filters show live records and source verification labels.
- Repository search for **pervious concrete** returns verified catalog results after the RUET import. Topic Explorer returns scored results for a related proposal.
- A signed-out browser is redirected to sign-in when visiting `/submit` and `/admin`.
- A verified student can save a draft, attach a permitted sample PDF or dataset, and submit it.
- A reviewer can open attachments and approve or reject the pending record. A separate signed-out browser can find an approved record and download its attachments.
