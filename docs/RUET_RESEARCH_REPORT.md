# RUET academic research collection

ResearchHub indexes publicly documented work associated with Rajshahi University of Engineering & Technology (RUET), Bangladesh. The collection is a research discovery aid. Its verification labels refer to evidence reviewed for the catalog.

## Collection results

| Research type | Verified | Eligible for the current database |
| --- | ---: | ---: |
| Undergraduate thesis | 20 | 4 |
| Master’s thesis | 20 | 17 |
| PhD dissertation | 3 | 2 |
| Journal article | 9 | 9 |
| Conference paper | 4 | 4 |
| **Total** | **56** | **36** |

The sources document a publication or completion year for 36 records. The other 20 are verified metadata records with both year fields blank. Three separate leads require verification. The source index contains 54 URLs. The verified records include 13 DOIs and nine public PDF links. The sources reviewed did not establish a linked dataset or source-code repository for any of the selected works.

## Department coverage

RUET lists four faculties and 18 departments. The collection covers 13 departments. Current official department names are used for indexing. A historical degree name, when relevant, remains in that record’s evidence. [RUET official department list](https://becm.ruet.ac.bd/) · [RUET admissions circular](https://www.me.ruet.ac.bd/public/storage/notices/admission-circular-for-ruet-2024-2025-session.pdf)

| Department | Undergraduate | Postgraduate | Publications | Verified | Date documented | Review leads |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Architecture | 0 | 0 | 1 | 1 | 1 | 0 |
| Building Engineering & Construction Management | 0 | 0 | 1 | 1 | 1 | 0 |
| Ceramic & Metallurgical Engineering | 1 | 0 | 0 | 1 | 1 | 0 |
| Civil Engineering | 8 | 4 | 2 | 14 | 6 | 0 |
| Computer Science & Engineering | 0 | 6 | 4 | 10 | 9 | 1 |
| Electrical & Computer Engineering | 0 | 0 | 1 | 1 | 1 | 0 |
| Electrical & Electronic Engineering | 4 | 7 | 0 | 11 | 10 | 0 |
| Electronics & Telecommunication Engineering | 2 | 0 | 1 | 3 | 1 | 1 |
| Industrial & Production Engineering | 3 | 1 | 0 | 4 | 1 | 0 |
| Materials Science & Engineering | 0 | 0 | 1 | 1 | 1 | 0 |
| Mechanical Engineering | 0 | 5 | 1 | 6 | 3 | 1 |
| Mechatronics Engineering | 2 | 0 | 0 | 2 | 0 | 0 |
| Urban & Regional Planning | 0 | 0 | 1 | 1 | 1 | 0 |

Chemical Engineering, Chemistry, Humanities, Mathematics, and Physics had no selected records in this batch. The report counts outputs supported by evidence. A faculty profile can cover multiple records and can appear under several RUET subdomains. The source index tracks the inspected evidence for each record.

## Evidence and normalization

1. Review official RUET supervision listings, department bibliographies, thesis materials, degree announcements, and named faculty and student records. Identify the actual awarding institution and department from the page content or corroborating documents. A departmental URL alone is insufficient because RUET mirrors some profiles across subdomains. [RUET Thesis Materials](https://www.ruet.ac.bd/page/thesis-materials) · [RUET CSE publications](https://www.cse.ruet.ac.bd/publications) · [RUET CSE doctoral degree announcement](https://phy.ruet.ac.bd/public/index.php/news-and-event/historic-moment-cse-ruet-awards-its-first-ever-phd-degree) · [RUET IPE supervision profile](https://www.ipe.ruet.ac.bd/Asadujjaman) · [RUET Civil Engineering supervision profile](https://becm.ruet.ac.bd/bulbulruet)
2. Corroborate publication identities using publisher pages, proceedings, Crossref, and field indexes or institutional archives. The institution resolver lists ROR `049ysg747` and OpenAlex `I17477748` for RUET. Those identifiers support discovery. Each imported record has item-level affiliation evidence. [OpenAlex RUET institution page](https://openalex.org/institutions/I17477748) · [Crossref ECE conference record](https://api.crossref.org/works/10.1109/peeiacon63629.2024.10799956) · [DBLP article record](https://dblp.org/rec/journals/caeai/SarkerPTH24.html) · [UTS accepted manuscript](https://opus.lib.uts.edu.au/handle/10453/192316)
3. Preserve published authors, titles, supervisors, and dates where documented. Distinguish a formal publication year from the evidence of thesis completion. Check repeated titles for coauthors and compare DOI, normalized title, type, institution, author overlap, and year before publishing. The script merges source URLs for recognised duplicates and guards against overwriting existing database entries.
4. Keep verified metadata, uncertain leads, and demonstrations separate. Unconfirmed course-project classification, joint authorship, and affiliation at publication are reasons to keep a lead in review. The verified JSON records missing metadata as `null`. Thirteen records include short editorial summaries based on sources. Original abstracts were not copied.

## Outputs

- [Verified JSON](../data/ruet-research-verified.json) and [verified CSV](../data/ruet-research-verified.csv)
- [Review queue](../data/ruet-research-review.json) and [source index](../data/ruet-research-sources.json)
- [Reproducible import and validation](../scripts/import-ruet-research.ts) and [transactional seed SQL](../supabase/ruet-research-seed.sql)

## Supabase validation

The import ran against local Supabase using the existing PostgreSQL schema. The first run inserted 36 verified rows. The immediate second run inserted zero. The records are approved and source verified, with no synthetic flags. The application reads them through the existing publishable-key client under row-level security. PostgreSQL stores the actual insertion time for each record. The portable dataset leaves `imported_at` blank because it has no single database target.

The existing catalog requires a year and non-empty abstract. For a thesis with only a documented completion year, the database uses it for filtering and the interface labels it as a completion year. A supplied editorial summary gets its own label. A record without either an abstract or summary displays an availability note. Undated records remain in the verified export. No unverified lead was imported.

The hosted project's SQL Editor requires owner access to apply the existing schema and RUET seed. The [deployment guide](../DEPLOYMENT_GUIDE.md) lists the commands and the hosted verification steps.
