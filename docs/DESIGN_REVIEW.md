# ResearchHub workspace design review

## Reference observations

| Reference | Observation and application |
| --- | --- |
| [Oxford University Research Archive](https://ora.ox.ac.uk/) | The visible search bar and explicit search scope anchor the archive. ResearchHub puts a large search input before browse filters. The live results URL presented a browser verification page, so search behavior was cross-checked against [the Bodleian guide](https://libguides.bodleian.ox.ac.uk/ora/searching-ORA). |
| [Cambridge Apollo](https://www.repository.cam.ac.uk/) | The root returned HTTP 503 in the in-app browser. The reachable [collection view](https://www.repository.cam.ac.uk/collections/0dc24c94-9829-4444-9d11-7756424a5f8c) and [publication record](https://www.repository.cam.ac.uk/items/e2bd2547-d643-4f0a-90a1-97dbb45b7072) supplied the search, browse, and document hierarchy. ResearchHub puts stable references and file links above the reading pane. |
| [MIST Digital Archive](https://dspace.mist.ac.bd/) | Separate discovery tools, linked titles, and grouped author and department metadata support scanning. Its [thesis search](https://dspace.mist.ac.bd/search?f.type=Thesis,equals) provides a clear reset action next to refinements. |
| [arXiv](https://arxiv.org/) | The [recent submissions list](https://arxiv.org/list/astro-ph/recent) uses a compact type hierarchy and explicit page range. ResearchHub emphasizes linked titles, puts publication information alongside them, and uses dividers between records. |
| [GitHub Explore](https://github.com/explore) | Search is within reach near the top of the workspace. [Trending](https://github.com/trending) shows how a linked title, quiet metadata, and a short description carry each entry. |
| [Linear](https://linear.app/) | The public product preview demonstrates a narrow rail, a small context bar, and a useful reading pane. Its [filter documentation](https://linear.app/docs/filters) reinforces shareable URL state and filter placement near results. |

ResearchHub uses two neutral surfaces, thin rules, and a single forest accent. Both `/` and `/research` render the same discovery workspace. Search, filtering, pagination, the publication record, and Topic Explorer keep their existing routes and data contracts.

## Visual review and refinement

1. The first Chrome pass captured the archive, publication, and Topic Explorer at 1440, 1280, 768, and 390 px. The 390 px archive displayed one full result after the expanded filters and a clipped placeholder. The refinement shortened the placeholder, moved filters into a disclosure on mobile, reduced metadata width on tablet, and moved keyboard focus into the opened navigation.
2. The second pass checked those changes on the RUET catalog. At 390 px the result group moved up by about 155 px, with two complete records visible. At 768 px the Topic Explorer guide still wrapped into a narrow column above the results. The final refinement put the form and results in reading order at that width and explained the overlap score next to the matches. Final Chrome captures show the archive, a verified RUET record, and Topic Explorer before and after a successful query at all four widths.

Browser checks covered keyboard navigation and Escape, search and filter persistence, clearing filters, citation copying, live similarity results, and viewport overflow. The repository also uses a pending state, a retry link that retains search and filters, and separate zero-result and absent-catalog messages.

The lower-left sidebar uses the emblem displayed in the official RUET website masthead alongside the full institution name. [RUET masthead asset](https://www.ruet.ac.bd/public/assets/images/ruet_website_logo2.png)
