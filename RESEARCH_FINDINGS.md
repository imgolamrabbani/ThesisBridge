# Repository research and seed data

Research reviewed 11 December 2026.

The project brief and initial workspace did not identify the target university. MIT and Harvard are reference institutions for this design study. The application seed contains **0 verified university records** and **24 synthetic demonstration records**.

## Institutional repositories and research programs

| Source | Observed practices and their application to ThesisBridge |
| --- | --- |
| MIT Libraries | The thesis preparation guide describes department-approved submission, archiving, and distribution through DSpace@MIT. It calls for titles, authors, supervisors, abstracts, and departmental information. A local repository benefits from a review step and separate fields for the supervisor and department. [MIT thesis specifications](https://libraries.mit.edu/distinctive-collections/thesis-specs/) · [MIT thesis submission](https://thesis-submit.mit.edu/) |
| MIT Electrical Engineering and Computer Science | Department research pages group faculty work into areas such as educational technology, machine learning, and graphics and vision. The undergraduate research program points students to prior projects and lab interests when looking for supervision. The repository lets a student browse by domain and search for an advisor where an archived record supplies one. [MIT EECS research](https://www.eecs.mit.edu/research/) · [MIT EECS research areas](https://www.eecs.mit.edu/research/computer-science/) · [Undergraduate research opportunities](https://www.eecs.mit.edu/academics/undergraduate-programs/opportunities/urop-and-superurop/) |
| Harvard Library | Undergraduate theses are discoverable through HOLLIS and DASH, with varying digitization and access. The cataloging guide distinguishes degree supervisors from authors, and degree-granting institutions from departments. The repository should display available metadata and link to the source record so readers can check access terms. [Harvard undergraduate thesis search](https://ask.library.harvard.edu/faq/82132) · [DASH](https://library.harvard.edu/services-tools/dash) · [Harvard cataloging practices](https://harvardwiki.atlassian.net/wiki/spaces/LibraryBestPractice/pages/58593461/Cataloging%2BTheses%2Band%2BDissertations%2BBest%2BPractices) |
| Harvard Dataverse and Zenodo | Dataset records can include documentation, code, descriptive metadata, persistent identifiers, and their own access rules. A thesis can link to the dataset’s record separately from the publication and its full text. [Harvard Dataverse](https://library.harvard.edu/services-tools/harvard-dataverse) · [Zenodo records](https://help.zenodo.org/docs/deposit/about-records/) · [Zenodo deposit workflow](https://help.zenodo.org/docs/deposit/create-new-upload/) |
| DSpace and InvenioRDM | The open-source DSpace contract describes browsing by fields such as subject and author. InvenioRDM distinguishes citation creators, contributors, and related resource identifiers. This informs separate filters for structured fields, author-based citations, and optional links to external resources. [DSpace source code](https://github.com/DSpace/DSpace) · [DSpace browse contract](https://github.com/DSpace/RestContract/blob/main/browses.md) · [InvenioRDM metadata reference](https://github.com/inveniosoftware/docs-invenio-rdm/blob/master/docs/reference/metadata.md) |

Two public MIT undergraduate theses illustrate available primary-source metadata:

- **Redesign of FlexLab cantilever beam for reduced resonance frequencies and increased damping.** Christopher T. Harmon, Mechanical Engineering, 2017. Advisor David Trumper. The abstract describes the redesign and testing of a cantilever beam for portable engineering instruction. The record provides a printable PDF and states copyright limits on redistribution. [DSpace@MIT record](https://dspace.mit.edu/entities/publication/9dedfd63-09e8-48c1-8973-3b0acdb3da7c)
- **An exploration and review of ethics instruction methods for undergraduate engineering students and an examination of the MIT Mechanical Engineering Department's current practices in teaching ethics.** Kiera A. Gavin, Mechanical Engineering, 2020. Advisor Maria Yang. The study used a survey to examine how undergraduate engineering students engaged with ethics instruction in a capstone course. The repository record provides a PDF and its terms of use. [DSpace@MIT record](https://dspace.mit.edu/entities/publication/fc8ea79f-fae1-4f0e-9000-36d90f2012fc)

## Scholarly indexes

| Index | Use in a target university import |
| --- | --- |
| Google Scholar | Search exact titles and authors and look for alternate access links. Scholar’s inclusion guide recommends a dedicated page per paper with title, authors, year, and the visible abstract. Confirm affiliation and access at the repository or publisher. [Search help](https://scholar.google.com/intl/en-US/scholar/help.html) · [Inclusion guidelines](https://scholar.google.com/intl/en-US/scholar/inclusion.html) |
| Crossref | Resolve known DOIs and compare publisher-deposited titles, years, authors, and available license data. Crossref notes that some deposited abstracts may be copyrighted. [Crossref REST API](https://www.crossref.org/documentation/retrieve-metadata/rest-api/) |
| OpenAlex | Search works by title, abstract, or keywords and use authorships, institutional affiliations, and publication locations to find candidates. Confirm that an institution was the degree grantor wherever a thesis is described that way. [OpenAlex works overview](https://help.openalex.org/data/works/) · [OpenAlex search](https://help.openalex.org/api/searching/) |
| Semantic Scholar | Use paper and author lookups, references, and available open-access PDF links to expand reading. Check links and metadata at the source before importing a record. [Semantic Scholar Academic Graph API](https://api.semanticscholar.org/api-docs) |

These public sources were consulted during design research. Repository search and topic matching use the local collection, so either feature can run without external scholarly API credentials.

## Undergraduate discovery needs

Public discussions describe difficulty narrowing a broad interest, judging whether time and data make it feasible, and selecting an advisor. An environmental science discussion suggests reading recent reviews and following their references. A psychology undergraduate describes a challenge in aligning the question with available research methods. A systems engineering student asks how to set a scope between a broad project and an overly simple one. These are individual experiences that informed the design. [Environmental science discussion](https://www.reddit.com/r/environmental_science/comments/1vlls8k/how_did_you_choose_your_bachelors_thesis_topic/) · [Psychology discussion](https://www.reddit.com/r/AskAcademia/comments/1q6ecwq/guidance_on_thesis_topic/) · [Systems engineering discussion](https://www.reddit.com/r/GradSchool/comments/1sh9qe9/how_did_you_choose_a_thesis_topic_without_making/)

The Topic Explorer accepts a proposed title or idea and shows matched keywords, record links, and approximate text similarity. Students can use results to identify useful vocabulary and related methods before consulting their supervisor and the wider literature. Sparse coverage, different wording, and unpublished work all limit what a score can establish. An empty result provides no evidence of originality.

## Seed data and verification

The [structured seed](supabase/research-seed.json) contains 24 sample records for 2022–2026, eight departments, and 20 category definitions, with records in 15 categories. All seed records use the `synthetic` verification status and the `Demonstration collection` affiliation. Credits use demonstration team roles. The records omit external identifiers, original-source links, and resource links. Four are designated featured.

The dataset includes intentional topic overlap. Search for **campus drainage and stormwater**, **keyword extraction from thesis abstracts**, or **classroom occupancy and indoor air quality** to explore clusters across departments and years.

For an institution-specific import, start with the university repository and department records. Verify each item’s title, byline, year, affiliation, and supervisor against a primary source, then check any DOI and resource links. Keep optional fields empty when undocumented, record the source URL, and check terms before sharing files or copying abstracts. Use a brief original summary if reuse rights are unclear. Deduplicate by DOI or repository identifier where supplied, then compare normalized titles, authors, and years.
