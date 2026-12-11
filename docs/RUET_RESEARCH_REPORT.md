# RUET academic research collection

ResearchHub indexes publicly documented work associated with Rajshahi University of Engineering & Technology (RUET), Bangladesh. The collection is a research discovery aid. Its verification labels refer to evidence reviewed for the catalog.

## Collection results

| Research type | Verified | Eligible for the current database |
| --- | ---: | ---: |
| Undergraduate thesis | 27 | 11 |
| Master’s thesis | 24 | 21 |
| PhD dissertation | 4 | 3 |
| Journal article | 25 | 25 |
| Conference paper | 6 | 6 |
| **Total** | **86** | **66** |

The sources document a publication or completion year for 66 records. The other 20 are verified metadata records with both year fields blank. Three separate leads require verification. The source index contains 88 URLs. The verified records include 31 DOIs and 25 public PDF links. The sources reviewed did not establish a linked dataset or source-code repository for any of the selected works.

## Department coverage

RUET lists four faculties and 18 departments. The collection covers 13 departments. Current official department names are used for indexing. A historical degree name, when relevant, remains in that record’s evidence. [RUET official department list](https://becm.ruet.ac.bd/) · [RUET admissions circular](https://www.me.ruet.ac.bd/public/storage/notices/admission-circular-for-ruet-2024-2025-session.pdf)

| Department | Undergraduate | Postgraduate | Publications | Verified | Date documented | Review leads |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Architecture | 0 | 0 | 1 | 1 | 1 | 0 |
| Building Engineering & Construction Management | 0 | 0 | 1 | 1 | 1 | 0 |
| Ceramic & Metallurgical Engineering | 1 | 0 | 0 | 1 | 1 | 0 |
| Civil Engineering | 8 | 4 | 4 | 16 | 8 | 0 |
| Computer Science & Engineering | 0 | 6 | 7 | 13 | 12 | 1 |
| Electrical & Computer Engineering | 0 | 0 | 2 | 2 | 2 | 0 |
| Electrical & Electronic Engineering | 4 | 12 | 4 | 20 | 19 | 0 |
| Electronics & Telecommunication Engineering | 2 | 0 | 1 | 3 | 1 | 1 |
| Industrial & Production Engineering | 3 | 1 | 3 | 7 | 4 | 0 |
| Materials Science & Engineering | 0 | 0 | 1 | 1 | 1 | 0 |
| Mechanical Engineering | 0 | 5 | 2 | 7 | 4 | 1 |
| Mechatronics Engineering | 2 | 0 | 0 | 2 | 0 | 0 |
| Urban & Regional Planning | 7 | 0 | 5 | 12 | 12 | 0 |

Chemical Engineering, Chemistry, Humanities, Mathematics, and Physics had no selected records in this batch. The report counts outputs supported by evidence. A faculty profile can cover multiple records and can appear under several RUET subdomains. The source index tracks the inspected evidence for each record.

## Evidence and normalization

1. Review official RUET supervision listings, department bibliographies, thesis materials, degree announcements, and named faculty and student records. Identify the actual awarding institution and department from the page content or corroborating documents. A departmental URL alone is insufficient because RUET mirrors some profiles across subdomains. [RUET Thesis Materials](https://www.ruet.ac.bd/page/thesis-materials) · [RUET CSE publications](https://www.cse.ruet.ac.bd/publications) · [RUET CSE doctoral degree announcement](https://phy.ruet.ac.bd/public/index.php/news-and-event/historic-moment-cse-ruet-awards-its-first-ever-phd-degree) · [RUET IPE supervision profile](https://www.ipe.ruet.ac.bd/Asadujjaman) · [RUET Civil Engineering supervision profile](https://becm.ruet.ac.bd/bulbulruet)
2. Corroborate publication identities using publisher pages, proceedings, Crossref, and field indexes or institutional archives. The institution resolver lists ROR `049ysg747` and OpenAlex `I17477748` for RUET. Those identifiers support discovery. Each imported record has item-level affiliation evidence. [OpenAlex RUET institution page](https://openalex.org/institutions/I17477748) · [Crossref ECE conference record](https://api.crossref.org/works/10.1109/peeiacon63629.2024.10799956) · [DBLP article record](https://dblp.org/rec/journals/caeai/SarkerPTH24.html) · [UTS accepted manuscript](https://opus.lib.uts.edu.au/handle/10453/192316)
3. Preserve published authors, titles, supervisors, and dates where documented. Distinguish a formal publication year from the evidence of thesis completion. Check repeated titles for coauthors and compare DOI, normalized title, type, institution, author overlap, and year before publishing. The script merges source URLs for recognised duplicates and guards against overwriting existing database entries.
4. Keep verified metadata, uncertain leads, and demonstrations separate. Unconfirmed course-project classification, joint authorship, and affiliation at publication are reasons to keep a lead in review. The verified JSON records missing metadata as `null`. Thirty-one records include short editorial summaries based on sources. Original abstracts were not copied.

## Research expansion and links

The next pass added 16 journal articles, two conference papers, and 12 date-documented theses. The paper audit matched the original 13 journal or conference DOIs to their titles and corrected six publication destinations and one publisher PDF. Every paper has a work-specific publication page. The 12 new thesis entries draw on official supervision records and the Bangladesh Institute of Planners dissertation bibliography. For theses with no public copy located, the bibliography and supervisor records are displayed as verification evidence. [BIP dissertation bibliography](https://www.bip.org.bd/admin/uploads/bip-publication/publication-41/paper/J0HXUV1365ILTPW7QRZOKSE28.pdf#page=15) · [RUET EEE supervision](https://mse.ruet.ac.bd/mri.sheikh) · [BengaliNet publisher record](https://www.mdpi.com/2076-3417/11/15/6845)

## Outputs

- [Verified JSON](../data/ruet-research-verified.json) and [verified CSV](../data/ruet-research-verified.csv)
- [Review queue](../data/ruet-research-review.json) and [source index](../data/ruet-research-sources.json)
- [Reproducible import and validation](../scripts/import-ruet-research.ts) and [transactional seed SQL](../supabase/ruet-research-seed.sql)

## Supabase validation

The import ran against local Supabase using the existing PostgreSQL schema. The initial run inserted 36 verified rows. The expansion added 30 records and refreshed seven previously imported publication or PDF links, bringing the local catalog to 66 verified records. A repeat inserted zero and refreshed zero. The records are approved and source verified, with no synthetic flags. The application reads them through the existing publishable-key client under row-level security. PostgreSQL stores the actual insertion time for each record. The portable dataset leaves `imported_at` blank because it has no single database target.

The existing catalog requires a year and non-empty abstract. For a thesis with only a documented completion year, the database uses it for filtering and the interface labels it as a completion year. A supplied editorial summary gets its own label. A record without either an abstract or summary displays an availability note. Undated records remain in the verified export. No unverified lead was imported.

The hosted Supabase catalog and the [live archive](https://thesisbridge-ruet.vercel.app/research) both returned all 66 eligible record IDs on 11 December 2026. The [deployment guide](../DEPLOYMENT_GUIDE.md) lists the commands and the hosted verification steps.
