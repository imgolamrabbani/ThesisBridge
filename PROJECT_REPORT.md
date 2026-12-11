# ResearchHub

University Research and Thesis Repository  
Software project report · 11 December 2026

## Abstract

ResearchHub is a web application for archiving university theses and other research. Its public repository supports search, filtering, citations, and access to available resources. A student can compare a proposed topic with earlier records, save research, and submit work. An administrator reviews each submitted record before it becomes public. The demonstration collection contains 24 clearly labeled synthetic records spanning eight departments, since the target university was not identified in the supplied brief.

## Problem and objectives

Students choosing a thesis topic may need to search department websites, library catalogs, file stores, and scholarly indexes to see prior work. Incomplete records make it difficult to identify an advisor, tell whether a dataset is available, or compare earlier projects. A missing search result can reflect the limits of the available collection.

ResearchHub addresses the local discovery and submission problem with four objectives.

1. Give readers a searchable archive with consistent metadata and links to available research resources.
2. Help students collect prior work and explore related topics before discussing a proposal with a supervisor.
3. Preserve research through a submission workflow with clear review states and recorded decisions.
4. Enforce access rules for student records, administrator actions, and unpublished files at the database and storage layers.

## Existing systems and proposed approach

MIT Libraries documents separate student and departmental responsibilities for preparing and depositing theses. Its public DSpace records illustrate the value of collecting the advisor, institution, department, year, abstract, and stable record address together. Harvard’s undergraduate thesis guidance illustrates how catalog discovery and full-text access can vary across collections. ResearchHub adopts a searchable local record linked to its source and a separate decision about publication or file access. [MIT thesis specifications](https://libraries.mit.edu/distinctive-collections/thesis-specs/) · [Harvard undergraduate thesis guidance](https://ask.library.harvard.edu/faq/82132)

Crossref and OpenAlex support broader publication discovery. Dataverse and Zenodo give datasets descriptions and identifiers of their own. ResearchHub stores optional DOI, publication, PDF, and dataset references so a reader can find a resource at its original host. Its local search and topic tools use PostgreSQL. [Research findings and source review](RESEARCH_FINDINGS.md)

## Implementation

| Area | Project implementation |
| --- | --- |
| Public portal | Landing page with database-derived counts and exploration links, searchable repository, research details, Topic Explorer, and About page |
| Student workspace | Email-based accounts, personal profile, submission status and feedback, bookmark management, editable drafts and rejected submissions |
| Research submission | Required bibliographic fields, optional publication resources, persistent drafts, PDF and dataset uploads with progress feedback |
| Review | Status views for pending, approved, and rejected submissions, signed access to attachments, review history, and department and domain management |
| Application stack | Next.js App Router, React, TypeScript, CSS, Supabase Auth, PostgreSQL, PostgREST, and Storage |
| Search and topic matching | PostgreSQL full-text search, indexed substring matching, trigram comparison, and matching keyword phrases scored against approved records |
| Data model | Auth profiles, departments, research categories, research papers, bookmarks, and submission reviews. The private storage bucket holds uploaded files. |
| Deployment | Versioned application and SQL designed for reproducible provisioning on Supabase and Vercel free-tier infrastructure |

The database distinguishes public approval from verification of the source. Registration creates a student profile, and the project owner assigns administrator privileges separately. A student can change owned drafts and rejected records. During review, PostgreSQL records the decision and updates publication status in one transaction. The application also checks ownership, attachment scope, and current record version during edits.

The [software requirements](SOFTWARE_REQUIREMENTS.md) define acceptance criteria. The [system architecture](SYSTEM_ARCHITECTURE.md) shows the component, use case, data flow, authentication, and submission diagrams. The [database design](DATABASE_DESIGN.md) contains the entity relationship diagram and data rules. See the [API documentation](API_DOCUMENTATION.md) for the database interfaces.

## Data provenance

| Measure | Seed collection |
| --- | ---: |
| Verified records from the target university | 0 |
| Synthetic demonstration records | 24 |
| Departments | 8 |
| Research domains with seeded records | 15 |
| Example publication years | 2022–2026 |

All example papers use the `synthetic` verification status and the `Demonstration collection` affiliation. Person fields use demonstration roles. Public examples from other institutions were reviewed for design and cited in the research findings. The structured seed and SQL import are included in the repository. [Research findings and seed provenance](RESEARCH_FINDINGS.md)

## Evaluation and limitations

Evaluation covers public search and filters, authentication, submission state transitions, PDF and dataset access, bookmarks, role enforcement, topic matching, mobile layout, and build correctness. The [test report](TEST_REPORT.md) records executed checks, results, and any unverified paths. The [deployment guide](DEPLOYMENT_GUIDE.md) records hosted setup steps, including schema installation and administrator provisioning.

Topic similarity measures lexical overlap within the local archive. Scores depend on the vocabulary students enter and the coverage of the collection. An examiner should treat a score as a way to find reading material. A full literature review and academic judgment are needed to assess research novelty. Recovery and confirmation email behavior depend on project configuration. The app handles small attachments and relies on external hosts for linked material. Production adoption would require institutional approval, a verified metadata import, and policies for publication, privacy, retention, and archival formats.

Potential extensions include an institutional identity provider, metadata interoperability with library systems, formal embargo management, and larger-scale data preservation.

## Five-minute examination demonstration

Prepare a seeded instance and two separate browser sessions with verified access, one student and one administrator. Prepare a small PDF and a CSV you have permission to share. Have one separate pending demonstration submission available for the rejection example. Follow the [deployment guide](DEPLOYMENT_GUIDE.md) to assign administrator access to a dedicated account.

| Time | Action and narration |
| --- | --- |
| 0:00–0:40 | Open the landing page. “ResearchHub helps students find earlier work and gives supervisors a repository review workflow. These counts come from the selected database. The current collection uses labeled synthetic records.” |
| 0:40–1:25 | Search **campus drainage**, filter by **Civil Engineering**, and open a record. Show the abstract, keywords, and citation action. “A record brings together metadata and links for the resources its contributor supplied.” |
| 1:25–2:05 | Open Topic Explorer and enter **campus drainage and stormwater**. Open a result and point to matched keywords. “The score measures textual overlap with research already in this repository. I would use these matches to start a literature review.” |
| 2:05–3:10 | Switch to the student session. Bookmark a record, open the personal workspace, and use a prepared draft to upload the sample PDF and dataset. Then select **Submit for review**. “This record stays in the student workspace and administrator queue until review.” |
| 3:10–4:25 | Switch to the administrator. Approve the submission and reject the other prepared item with a short feedback note. “These actions record the review result. Rejected work returns to the student for correction.” |
| 4:25–5:00 | In a signed-out window, locate the newly approved record and open an attached resource. In the student workspace, show rejection feedback on the other item. “The same system manages private drafts, reviewed submissions, and the published collection.” |

Use titles prefixed with **Demo** and the **Demonstration collection** affiliation when creating records for this presentation. Keep credentials and email contents off screen.

## References

- [MIT Libraries thesis specifications](https://libraries.mit.edu/distinctive-collections/thesis-specs/)
- [Harvard Library undergraduate thesis guidance](https://ask.library.harvard.edu/faq/82132)
- [Harvard Dataverse](https://library.harvard.edu/services-tools/harvard-dataverse)
- [DSpace repository source and interface links](https://github.com/DSpace/DSpace)
- [Crossref REST API](https://www.crossref.org/documentation/retrieve-metadata/rest-api/)
- [OpenAlex works overview](https://help.openalex.org/data/works/)
- [Research findings, source examples, and dataset method](RESEARCH_FINDINGS.md)
