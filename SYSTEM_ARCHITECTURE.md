# System architecture

ResearchHub uses a Next.js App Router application with TypeScript and Supabase Auth, PostgreSQL, and Storage. Public pages and protected workspaces share the same application. Next.js renders data-backed pages, while browser components handle interactions such as upload progress and citation copying. PostgreSQL enforces access controls on requests from both clients.

## Components and trust boundaries

```mermaid
flowchart LR
    Browser["Browser"]

    subgraph App["Next.js application"]
        Pages["App Router pages"]
        Actions["Server actions and auth handlers"]
        Proxy["Session refresh proxy"]
        ServerSDK["Supabase server client"]
    end

    subgraph Backend["Supabase project"]
        Auth["Auth and sessions"]
        API["PostgREST and SQL functions"]
        DB[("PostgreSQL with grants and RLS")]
        Storage[("Private research-files bucket")]
    end

    Browser --> Pages
    Browser --> Actions
    Browser --> Proxy
    Pages --> ServerSDK
    Actions --> ServerSDK
    Proxy --> Auth
    ServerSDK --> Auth
    ServerSDK --> API
    ServerSDK --> Storage
    Browser -->|"Authenticated submission updates"| API
    Browser -->|"Authenticated uploads"| Storage
    API --> DB
    Auth -->|"Profile creation trigger"| DB
    Storage -->|"Object access policy checks"| DB
```

Both Supabase clients use the public project URL, publishable key, and the user's session when signed in. A request proxy refreshes session cookies. The application checks user identity on protected routes and looks up the stored profile role before administering the review queue. PostgreSQL also enforces ownership, role, and status requirements through policy predicates, grants, and the review function.

Core modules live in `app/`, `components/`, `lib/`, and `supabase/`. Branding is configurable. The setup SQL creates the tables, policies, functions, indexes, and storage configuration. The seed SQL provides the demonstration collection.

| Application area | Routes |
| --- | --- |
| Public discovery | `/`, `/research`, `/research/[id]`, `/explorer`, and `/about` |
| Accounts | `/login`, `/register`, `/forgot-password`, and `/reset-password` |
| Student workspace | `/dashboard`, `/submit`, and `/submit/[id]` |
| Administrator workspace | `/admin` and `/admin/[id]` |
| Session and resource handlers | `/auth/callback`, `/auth/confirm`, and `/research/[id]/files/[kind]` |

## Use cases

```mermaid
flowchart LR
    Visitor["Visitor"]
    Student["Student or researcher"]
    Admin["Administrator"]
    Operator["Supabase project owner"]

    subgraph Scope["ResearchHub"]
        Browse(["Browse, filter, and view records"])
        Explore(["Compare a thesis topic"])
        Cite(["Read resources and copy a citation"])
        Account(["Manage account and profile"])
        Submit(["Save, edit, and submit research"])
        Save(["Save and remove bookmarks"])
        Review(["Approve or reject pending work"])
        Taxonomy(["Manage departments and domains"])
        Configure(["Configure branding and grant roles"])
    end

    Visitor --> Browse
    Visitor --> Explore
    Visitor --> Cite
    Student --> Browse
    Student --> Account
    Student --> Submit
    Student --> Save
    Admin --> Browse
    Admin --> Review
    Admin --> Taxonomy
    Operator --> Configure
```

## Research discovery data flow

```mermaid
flowchart LR
    Reader["Research reader"]
    Filters["Query, filters, sort, and page"]
    Idea["Proposed title or idea"]
    Discovery["Next.js archive and Topic Explorer"]
    Query["PostgreSQL search and similarity functions"]
    Visible[("Visible research and taxonomies")]
    Results["Page of records or ranked matches"]
    Record["Record detail"]
    File["Authorized file or source link"]

    Reader --> Filters --> Discovery
    Reader --> Idea --> Discovery
    Discovery --> Query
    Query -->|"Query under caller's database role"| Visible
    Visible --> Query
    Query --> Results --> Reader
    Reader --> Record --> File
```

The archive query weights matches in titles and keywords above author and supervisor names and abstract text. It combines PostgreSQL full-text matching and literal substring matching, with GIN indexes for the generated search fields. It filters by department, domain, year, and status, and returns paginated results. Public counts and featured and recent entries come from the database.

Topic Explorer passes the idea to `similar_research`. The function compares normalized input with titles and abstract text using PostgreSQL trigram matching, adds credit for matching keyword phrases, and returns approved records above a threshold. The details page can reuse the function with the current record excluded. The resulting score expresses text overlap with the local collection.

## Authentication workflow

```mermaid
sequenceDiagram
    actor User
    participant App as Next.js
    participant Auth as Supabase Auth
    participant DB as PostgreSQL

    User->>App: Register or sign in
    App->>Auth: Create account or authenticate
    opt New user
        Auth->>DB: Create a student profile via trigger
    end
    opt Email confirmation configured
        Auth-->>User: Email a confirmation link
        User->>App: Open callback or confirmation handler
        App->>Auth: Exchange code or verify token
    end
    Auth-->>App: Issue or refresh session
    App-->>User: Set session cookies and redirect
    User->>App: Open workspace or administration
    App->>Auth: Verify user identity
    opt Administration route
        App->>DB: Read assigned role
    end
    App->>DB: Request permitted records under user session
    DB-->>App: Apply grants and row policies
```

Password recovery uses Supabase email and a session-backed reset form. Successful auth callbacks accept same-origin destinations. Email delivery, link behavior, and account confirmation depend on the project’s Supabase Auth settings.

## Submission and review workflow

```mermaid
stateDiagram-v2
    [*] --> Draft: Create draft
    Draft --> Draft: Save changes
    Draft --> Pending: Submit for review
    Pending --> Approved: Approve
    Pending --> Rejected: Reject with feedback
    Rejected --> Draft: Save revision
    Rejected --> Pending: Resubmit revision
    Draft --> [*]: Delete draft
    Rejected --> [*]: Delete rejected item
```

1. The browser validates form fields and any selected files, then creates a draft to obtain the record ID when needed.
2. Files upload directly to Supabase Storage under a path scoped to the user and research record. The bucket applies size, MIME type, and object policies.
3. The browser updates attachment paths and moves the paper to the requested saved or pending state. The update matches the version read by the form. The database validates that selected attachments exist and belong to that record.
4. The UI attempts to remove newly uploaded files on failure and superseded files after a successful update. Deletion clears attachment references and removes stored objects before deleting the record.
5. The administrator calls the review function. The database checks the role and pending status, updates publication state, and records the review in the same transaction.
6. The student can see a rejection and feedback in the workspace. Public readers can discover a submission once it is approved.

## Data and file access

`profiles` extends Supabase Auth users. `research_papers` relates to its owner, department, and research category. Ordered authors and keywords are bounded text arrays. `bookmarks` stores a unique user and paper pair, and `submission_reviews` records decisions and feedback. Source verification is separate from publication status.

The private bucket stores attachment files. Its read policy permits a paper’s owner or an administrator to access unpublished attachments and permits public access to the referenced files of approved papers. The record file handler checks visibility and redirects the reader to a download URL signed for 60 seconds. The administrator review page issues five-minute signed links for stored attachments. External HTTP and HTTPS links lead to resources governed by the host’s availability and rights.

See the [database design](DATABASE_DESIGN.md) and [API documentation](API_DOCUMENTATION.md) for schema and function details.
