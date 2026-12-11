-- Source: supabase/research-seed.json. Run after setup.sql.
-- The prospective university was not identified, so this collection is labeled synthetic.
begin;

create temporary table research_seed_import (data jsonb not null) on commit drop;
insert into research_seed_import values (
$seed_data$
{
  "departments": [
    {
      "slug": "computer-science",
      "name": "Computer Science"
    },
    {
      "slug": "electrical-engineering",
      "name": "Electrical Engineering"
    },
    {
      "slug": "civil-engineering",
      "name": "Civil Engineering"
    },
    {
      "slug": "environmental-science",
      "name": "Environmental Science"
    },
    {
      "slug": "education",
      "name": "Education"
    },
    {
      "slug": "urban-planning",
      "name": "Urban Planning"
    },
    {
      "slug": "library-science",
      "name": "Library and Information Science"
    },
    {
      "slug": "public-policy",
      "name": "Public Policy"
    }
  ],
  "categories": [
    {
      "slug": "artificial-intelligence",
      "name": "Artificial Intelligence"
    },
    {
      "slug": "machine-learning",
      "name": "Machine Learning"
    },
    {
      "slug": "deep-learning",
      "name": "Deep Learning"
    },
    {
      "slug": "natural-language-processing",
      "name": "Natural Language Processing"
    },
    {
      "slug": "computer-vision",
      "name": "Computer Vision"
    },
    {
      "slug": "cybersecurity",
      "name": "Cybersecurity"
    },
    {
      "slug": "data-science",
      "name": "Data Science"
    },
    {
      "slug": "software-engineering",
      "name": "Software Engineering"
    },
    {
      "slug": "networking",
      "name": "Networking"
    },
    {
      "slug": "internet-of-things",
      "name": "Internet of Things"
    },
    {
      "slug": "robotics",
      "name": "Robotics"
    },
    {
      "slug": "human-computer-interaction",
      "name": "Human-Computer Interaction"
    },
    {
      "slug": "database-systems",
      "name": "Database Systems"
    },
    {
      "slug": "blockchain",
      "name": "Blockchain"
    },
    {
      "slug": "cloud-computing",
      "name": "Cloud Computing"
    },
    {
      "slug": "environmental-monitoring",
      "name": "Environmental Monitoring"
    },
    {
      "slug": "sustainable-infrastructure",
      "name": "Sustainable Infrastructure"
    },
    {
      "slug": "education-research",
      "name": "Education Research"
    },
    {
      "slug": "information-retrieval",
      "name": "Information Retrieval"
    },
    {
      "slug": "public-services",
      "name": "Public Services"
    }
  ],
  "papers": [
    {
      "title": "Forecasting Campus Building Energy Demand with Weather and Occupancy",
      "authors": [
        "Demonstration energy team"
      ],
      "department_slug": "electrical-engineering",
      "university": "Demonstration collection",
      "publication_year": 2026,
      "abstract": "This example outlines a day-ahead forecasting study for campus buildings. It compares a seasonal baseline with regression models that use synthetic meter readings, outdoor temperature, and room schedules. The assessment separates term weeks from holidays and reports absolute forecast error to illustrate changing demand patterns.",
      "keywords": [
        "energy forecasting",
        "campus buildings",
        "occupancy",
        "time series"
      ],
      "category_slug": "machine-learning",
      "verification_status": "synthetic",
      "featured": true,
      "supervisor": "Demonstration engineering supervisor"
    },
    {
      "title": "Low-Cost Indoor Air Quality Sensors for University Classrooms",
      "authors": [
        "Demonstration environment team"
      ],
      "department_slug": "environmental-science",
      "university": "Demonstration collection",
      "publication_year": 2026,
      "abstract": "A proposed classroom monitoring study evaluates the practicality of low-cost sensors for carbon dioxide, temperature, and humidity. The scenario compares sensor placement strategies, checks for measurement drift, and relates occupancy estimates to ventilation patterns using simulated observations.",
      "keywords": [
        "indoor air quality",
        "classrooms",
        "occupancy",
        "sensor calibration"
      ],
      "category_slug": "environmental-monitoring",
      "verification_status": "synthetic",
      "featured": true,
      "supervisor": "Demonstration environmental supervisor"
    },
    {
      "title": "Keyword Extraction from Undergraduate Thesis Abstracts",
      "authors": [
        "Demonstration language team"
      ],
      "department_slug": "computer-science",
      "university": "Demonstration collection",
      "publication_year": 2026,
      "abstract": "This demonstration compares frequency-based and graph-based keyword extraction on a collection of fictional thesis abstracts. The study design calls for a manually tagged evaluation set and measures which methods retain domain-specific phrases and which tend to return generic academic terms.",
      "keywords": [
        "keyword extraction",
        "thesis abstracts",
        "information retrieval",
        "academic metadata"
      ],
      "category_slug": "natural-language-processing",
      "verification_status": "synthetic",
      "featured": true,
      "supervisor": "Demonstration computing supervisor"
    },
    {
      "title": "Accessible Filters for Academic Repository Search",
      "authors": [
        "Demonstration accessibility team"
      ],
      "department_slug": "library-science",
      "university": "Demonstration collection",
      "publication_year": 2025,
      "abstract": "This scenario compares two filter layouts for a digital research repository. A proposed evaluation uses keyboard-only browsing, screen-reader announcements, and task completion observations to examine whether students can locate relevant theses and recover from an overly narrow query.",
      "keywords": [
        "academic search",
        "accessibility",
        "faceted search",
        "thesis discovery"
      ],
      "category_slug": "human-computer-interaction",
      "verification_status": "synthetic",
      "featured": true,
      "supervisor": "Demonstration library supervisor"
    },
    {
      "title": "Visual Survey of Sidewalk Accessibility Around Campus",
      "authors": [
        "Demonstration mobility team"
      ],
      "department_slug": "urban-planning",
      "university": "Demonstration collection",
      "publication_year": 2025,
      "abstract": "An example workflow examines how annotated sidewalk images might support an accessibility inventory. The proposed comparison focuses on detecting curb ramps and surface obstructions, documenting uncertain predictions, and confirming results through a manual route survey.",
      "keywords": [
        "sidewalk accessibility",
        "campus mobility",
        "image annotation",
        "curb ramps"
      ],
      "category_slug": "computer-vision",
      "verification_status": "synthetic",
      "featured": false,
      "supervisor": "Demonstration planning supervisor"
    },
    {
      "title": "Rainfall Nowcasting for Campus Paths Using Public Weather Signals",
      "authors": [
        "Demonstration water team"
      ],
      "department_slug": "civil-engineering",
      "university": "Demonstration collection",
      "publication_year": 2025,
      "abstract": "This fictional study describes a short-horizon rainfall model for planning around flooded campus footpaths. It illustrates how to split observations by storm event, compare forecasts with a persistence baseline, and communicate uncertainty to facilities staff without claiming operational accuracy.",
      "keywords": [
        "rainfall nowcasting",
        "campus drainage",
        "time series",
        "flood risk"
      ],
      "category_slug": "data-science",
      "verification_status": "synthetic",
      "featured": false
    },
    {
      "title": "Mapping Campus Drainage Bottlenecks with Elevation and Rainfall Scenarios",
      "authors": [
        "Demonstration civil team"
      ],
      "department_slug": "civil-engineering",
      "university": "Demonstration collection",
      "publication_year": 2024,
      "abstract": "This example proposes combining a simplified elevation model with simulated rain events to rank locations that might require a drainage inspection. Its evaluation plan compares mapped flow accumulation against structured observations and records uncertainty around low-resolution elevation data.",
      "keywords": [
        "campus drainage",
        "stormwater",
        "elevation models",
        "flood risk"
      ],
      "category_slug": "sustainable-infrastructure",
      "verification_status": "synthetic",
      "featured": false,
      "supervisor": "Demonstration engineering supervisor"
    },
    {
      "title": "Evaluating Permeable Pavement in a Simulated Campus Courtyard",
      "authors": [
        "Demonstration materials team"
      ],
      "department_slug": "civil-engineering",
      "university": "Demonstration collection",
      "publication_year": 2023,
      "abstract": "The example models runoff from a fictional courtyard under different permeable paving designs. It introduces trade-offs among surface infiltration, maintenance intervals, and peak runoff under several synthetic stormwater scenarios.",
      "keywords": [
        "stormwater",
        "permeable pavement",
        "campus drainage",
        "runoff"
      ],
      "category_slug": "sustainable-infrastructure",
      "verification_status": "synthetic",
      "featured": false
    },
    {
      "title": "Designing a Water-Level Sensor Network for Campus Drainage",
      "authors": [
        "Demonstration sensors team"
      ],
      "department_slug": "electrical-engineering",
      "university": "Demonstration collection",
      "publication_year": 2025,
      "abstract": "A conceptual wireless sensor network records water levels around a simulated drainage system. The example explains how sampling frequency, battery capacity, and radio coverage affect the continuity of observations during a storm.",
      "keywords": [
        "sensor networks",
        "campus drainage",
        "stormwater",
        "battery life"
      ],
      "category_slug": "internet-of-things",
      "verification_status": "synthetic",
      "featured": false
    },
    {
      "title": "Comparing Green Roof Scenarios for Summer Cooling",
      "authors": [
        "Demonstration climate team"
      ],
      "department_slug": "environmental-science",
      "university": "Demonstration collection",
      "publication_year": 2024,
      "abstract": "This example compares roof assemblies for a hypothetical campus building by examining simulated surface temperatures and cooling demand. A sensitivity analysis varies plant cover, irrigation schedules, and the assumed roof insulation.",
      "keywords": [
        "green roofs",
        "campus buildings",
        "energy demand",
        "urban heat"
      ],
      "category_slug": "sustainable-infrastructure",
      "verification_status": "synthetic",
      "featured": false
    },
    {
      "title": "Detecting Unusual Energy Use in Teaching Laboratories",
      "authors": [
        "Demonstration energy team"
      ],
      "department_slug": "electrical-engineering",
      "university": "Demonstration collection",
      "publication_year": 2025,
      "abstract": "A fictional study evaluates rules and anomaly detection models on simulated electricity meter readings from teaching laboratories. The evaluation distinguishes unusual energy demand from expected changes during examination weeks, equipment maintenance, and scheduled lab sessions.",
      "keywords": [
        "energy forecasting",
        "campus buildings",
        "anomaly detection",
        "time series"
      ],
      "category_slug": "machine-learning",
      "verification_status": "synthetic",
      "featured": false
    },
    {
      "title": "Estimating Classroom Occupancy from CO₂ Trends",
      "authors": [
        "Demonstration environment team"
      ],
      "department_slug": "environmental-science",
      "university": "Demonstration collection",
      "publication_year": 2024,
      "abstract": "This example explores how classroom ventilation and sensor placement affect occupancy estimates derived from simulated carbon dioxide time series. It proposes comparing outputs against a synthetic timetable and documenting when a poorly ventilated room distorts the estimate.",
      "keywords": [
        "occupancy",
        "classrooms",
        "indoor air quality",
        "time series"
      ],
      "category_slug": "environmental-monitoring",
      "verification_status": "synthetic",
      "featured": false
    },
    {
      "title": "The Effect of Search Feedback on First-Year Literature Review Tasks",
      "authors": [
        "Demonstration teaching team"
      ],
      "department_slug": "education",
      "university": "Demonstration collection",
      "publication_year": 2023,
      "abstract": "A proposed classroom evaluation examines whether search feedback changes how first-year students revise their literature queries. The scenario tracks the breadth of selected sources, the use of alternate vocabulary, and the quality of the citations gathered for a short literature review.",
      "keywords": [
        "literature review",
        "academic search",
        "information literacy",
        "student feedback"
      ],
      "category_slug": "education-research",
      "verification_status": "synthetic",
      "featured": false,
      "supervisor": "Demonstration education supervisor"
    },
    {
      "title": "Research Topic Discovery with Keyword and Title Overlap",
      "authors": [
        "Demonstration library team"
      ],
      "department_slug": "library-science",
      "university": "Demonstration collection",
      "publication_year": 2025,
      "abstract": "This example compares title overlap and controlled keywords as signals for retrieving locally relevant theses. It uses a fictional test collection, provides sample queries with different levels of specificity, and discusses how broad wording can hide distinctions between research questions.",
      "keywords": [
        "thesis discovery",
        "academic search",
        "keyword extraction",
        "information retrieval"
      ],
      "category_slug": "information-retrieval",
      "verification_status": "synthetic",
      "featured": false
    },
    {
      "title": "Searching Across Discipline-Specific Thesis Vocabulary",
      "authors": [
        "Demonstration discovery team"
      ],
      "department_slug": "library-science",
      "university": "Demonstration collection",
      "publication_year": 2024,
      "abstract": "A simulated comparative search study explores how synonym groups influence retrieval across education, planning, and engineering abstracts. The proposed assessment tracks when additional matches are helpful and when a technical meaning introduces unrelated results.",
      "keywords": [
        "thesis abstracts",
        "academic search",
        "synonyms",
        "information retrieval"
      ],
      "category_slug": "information-retrieval",
      "verification_status": "synthetic",
      "featured": false
    },
    {
      "title": "Comparing Ways to Navigate Digital Collections Without a Mouse",
      "authors": [
        "Demonstration accessibility team"
      ],
      "department_slug": "education",
      "university": "Demonstration collection",
      "publication_year": 2024,
      "abstract": "The example outlines a usability assessment of keyboard sequences in a research library website. Participants in the proposed study would open a record, narrow a results list, and return to the results while researchers record navigation errors and focus changes.",
      "keywords": [
        "accessibility",
        "keyboard navigation",
        "faceted search",
        "academic search"
      ],
      "category_slug": "human-computer-interaction",
      "verification_status": "synthetic",
      "featured": false,
      "supervisor": "Demonstration education supervisor"
    },
    {
      "title": "Mapping Accessible Routes Between Research and Teaching Buildings",
      "authors": [
        "Demonstration mobility team"
      ],
      "department_slug": "urban-planning",
      "university": "Demonstration collection",
      "publication_year": 2026,
      "abstract": "An illustration of route planning studies the effect of path slope, curb ramps, and crossing conditions on campus accessibility. The scenario compares shortest paths with paths that meet a documented set of access criteria.",
      "keywords": [
        "sidewalk accessibility",
        "campus mobility",
        "route planning",
        "curb ramps"
      ],
      "category_slug": "public-services",
      "verification_status": "synthetic",
      "featured": false
    },
    {
      "title": "Campus Shuttle Reliability Analysis with Synthetic Trip Logs",
      "authors": [
        "Demonstration transport team"
      ],
      "department_slug": "urban-planning",
      "university": "Demonstration collection",
      "publication_year": 2023,
      "abstract": "A scheduling example compares headway variability and waiting time across fictional campus shuttle routes. The design estimates reliability by time of day and illustrates how the grouping of repeated delays can affect service recommendations.",
      "keywords": [
        "campus mobility",
        "transport reliability",
        "route planning",
        "time series"
      ],
      "category_slug": "data-science",
      "verification_status": "synthetic",
      "featured": false
    },
    {
      "title": "Source Metadata Quality in Student Research Repositories",
      "authors": [
        "Demonstration metadata team"
      ],
      "department_slug": "library-science",
      "university": "Demonstration collection",
      "publication_year": 2025,
      "abstract": "This example develops checks for missing author order, incomplete source links, and inconsistent department names in a synthesized research catalog. It considers whether structured provenance and documented review steps improve the usefulness of search filters.",
      "keywords": [
        "academic metadata",
        "provenance",
        "thesis discovery",
        "data quality"
      ],
      "category_slug": "database-systems",
      "verification_status": "synthetic",
      "featured": false
    },
    {
      "title": "Comparing Document Embeddings for Similar Thesis Abstracts",
      "authors": [
        "Demonstration language team"
      ],
      "department_slug": "computer-science",
      "university": "Demonstration collection",
      "publication_year": 2024,
      "abstract": "This hypothetical evaluation compares pretrained document embeddings with a lexical baseline on pairs of fictional research abstracts. The example calls for independent topic labels and reviews broadly similar pairs whose underlying research questions differ.",
      "keywords": [
        "thesis abstracts",
        "information retrieval",
        "document embeddings",
        "topic similarity"
      ],
      "category_slug": "deep-learning",
      "verification_status": "synthetic",
      "featured": false,
      "supervisor": "Demonstration computing supervisor"
    },
    {
      "title": "Offline-First Field Notes for Campus Environment Surveys",
      "authors": [
        "Demonstration software team"
      ],
      "department_slug": "computer-science",
      "university": "Demonstration collection",
      "publication_year": 2025,
      "abstract": "This sample project specifies an offline-first field notebook for environmental observation exercises. It proposes tests for reconciling edits after loss of connectivity and tracking the origin of measurements when students share a survey area.",
      "keywords": [
        "field surveys",
        "offline first",
        "environmental monitoring",
        "data quality"
      ],
      "category_slug": "software-engineering",
      "verification_status": "synthetic",
      "featured": false
    },
    {
      "title": "Planning Campus Network Coverage for Distributed Sensors",
      "authors": [
        "Demonstration sensors team"
      ],
      "department_slug": "electrical-engineering",
      "university": "Demonstration collection",
      "publication_year": 2022,
      "abstract": "An example network planning study compares candidate sensor reporting locations using simulated obstructions and radio coverage. It illustrates trade-offs among reporting delay, energy use, and redundancy for a small campus sensor network.",
      "keywords": [
        "sensor networks",
        "campus buildings",
        "radio coverage",
        "battery life"
      ],
      "category_slug": "networking",
      "verification_status": "synthetic",
      "featured": false
    },
    {
      "title": "Handling Missing Data in Campus Community Surveys",
      "authors": [
        "Demonstration policy team"
      ],
      "department_slug": "public-policy",
      "university": "Demonstration collection",
      "publication_year": 2023,
      "abstract": "This fictional study compares common treatments of unanswered survey questions using simulated responses about campus services. A sensitivity analysis illustrates how incomplete participation can change estimates across small respondent groups.",
      "keywords": [
        "public services",
        "survey design",
        "missing data",
        "data quality"
      ],
      "category_slug": "public-services",
      "verification_status": "synthetic",
      "featured": false
    },
    {
      "title": "Transparent Dataset Descriptions for Undergraduate Research Deposits",
      "authors": [
        "Demonstration metadata team"
      ],
      "department_slug": "library-science",
      "university": "Demonstration collection",
      "publication_year": 2026,
      "abstract": "This example explores whether a clear description of sampling, file formats, and reuse terms makes a research dataset easier to assess. A proposed user study compares concise description templates using a set of fictional data deposits.",
      "keywords": [
        "datasets",
        "academic metadata",
        "provenance",
        "data reuse"
      ],
      "category_slug": "information-retrieval",
      "verification_status": "synthetic",
      "featured": false,
      "supervisor": "Demonstration library supervisor"
    }
  ]
}
$seed_data$::jsonb
);

insert into public.departments (slug, name)
select department.slug, department.name
from research_seed_import
cross join lateral jsonb_to_recordset(data->'departments') as department(slug text, name text)
on conflict (slug) do nothing;

insert into public.research_categories (slug, name)
select category.slug, category.name
from research_seed_import
cross join lateral jsonb_to_recordset(data->'categories') as category(slug text, name text)
on conflict (slug) do nothing;

insert into public.research_papers (
  id, owner_id, title, authors, supervisor, department_id, university,
  publication_year, abstract, keywords, category_id, status, verification_status,
  doi, source_url, pdf_url, dataset_url, featured, published_at
)
select md5('researchhub-seed:' || p.title)::uuid, null, p.title, p.authors, p.supervisor, d.id, p.university,
  p.publication_year, p.abstract, p.keywords, c.id, 'approved', p.verification_status,
  p.doi, p.source_url, p.pdf_url, p.dataset_url, coalesce(p.featured, false),
  make_timestamptz(p.publication_year, 1, 1, 0, 0, 0, 'UTC')
from research_seed_import
cross join lateral jsonb_to_recordset(data->'papers') as p(
  title text, authors text[], supervisor text, department_slug text, university text,
  publication_year integer, abstract text, keywords text[], category_slug text,
  verification_status text, doi text, source_url text, pdf_url text, dataset_url text, featured boolean
)
join public.departments d on d.slug = p.department_slug
join public.research_categories c on c.slug = p.category_slug
on conflict (id) do nothing;

commit;
