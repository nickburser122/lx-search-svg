# Lx Search v5 · Dawn

Sandbox adaptation of https://github.com/datakid/lx-search (329eb74). No new deployment. Static app, no backend. Serve over HTTP(S) and open `index.html`. Built-in formulary: 1,261 rows before normalization. Experimental reference data, not a complete or current prescribing source.

## Interface

The activity drawer, keyboard shortcuts, engine picker, filters, cards, table, pinning, comparison, data tools and light/dark/system themes remain. `css/studio.css` and `js/studio.js` add local Inter typography, responsive controls, clickable query examples and a seeded static canvas landscape. `css/dawn.css` styles the capsule wordmark, search bar, controls and results. No subtitle. The landscape is hidden while browsing results.

## Startup and search

The entry point contains the data and app directly. No second HTML fetch, runtime patching or document rewrite. `src/original.html` remains the upstream data source for export tools with local font references. The entry CSP restricts resource loads and requests to the same origin (plus inline code and local image data/blob URLs). External web/image search is user-initiated. No CDN runtime dependencies. The legacy inline library in the copied document is inert. `js/bootstrap.js` and `js/v3-patches.js` are historical, not loaded. Never use the legacy modularizer to rebuild v4.

`js/search-engine.js` ranks indexed matches, warming one dataset per idle callback and caching small result sets. `vendor/fuse.min.mjs` is Fuse.js 7.5.0 from jsDelivr, used for fuzzy fallback, suggestions and filter lookup. Strict and lenient searches share one lazily created index per dataset. Input coalesces until after the next animation frame, skipping intermediate IME input and superseded work. Cards and rows load in groups of 14. Shared tokenization normalizes decimals, Arabic/Persian digits, percentages and unit aliases. Explicit numeric-unit pairs require exact indexed pairs; numeric queries skip generic Fuse fallback. No dose conversions or clinical equivalence implied. Token lookup is limited to 32 distinct terms. `sw.js` caches only the listed app shell. Increment CACHE for every release.

## Routes

- `index.html?q=celebrex` supports `avail=paid|free`, `sort=relevance|name-asc|name-desc|price-asc|price-desc`, `density=cards|table`, `f_class`, `f_form`, `f_authority`, `f_company`, `item=<id>`, `debug=data`.
- Operators include `under 50`, `over 20`, `class:cardio`, `auth:gp`, `form:tab`.
- `tests/search.html` runs 13 tokenizer checks and benchmarks token lookup against the source dataset; `tests/favicon.html` previews the icon.

## Data and storage

`localStorage`: `lxDataV3`, `pinnedItems`, `searchHistory`, `theme`, `lxSortMode`, `lxDensityMode`, `panelDockSides`, `preferredSearchEngine`. Storage is origin-specific.

The optional `data/formulary.json` is not included upstream. Generate it with `tools/export-json.html` or `node tools/export-json.mjs v3.0`. Supply `version`, `updated`, `paid` and `free` arrays in the exported format. Rows require `name`; preserve IDs to maintain pins. Refresh validates and saves the published file locally; right-click Refresh to revert to built-in data.

## Remaining work

Run tests/search.html, confirm offline installation and review browser network traffic. Check LCP, INP and CLS on representative devices and hosting before release. Publish a reviewed formulary JSON if remote refresh is needed. A future build step can strip the unused original library bytes and separate the dataset from the entry point.

MIT, see LICENSE. Inter: vendor/inter-license.txt. Fuse.js: Apache-2.0.
