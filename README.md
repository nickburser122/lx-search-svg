# Lx Search · Silk

Static adaptation of https://github.com/datakid/lx-search (upstream HEAD bb05dd9). Serve this directory over HTTP and open `/` or `index.html`. No build, backend or CDN is required. No public deployment made.

The built-in experimental formulary can be incomplete or outdated. Do not use it as a current prescribing source.

## Interface

- Light/dark/system themes with the original favicon.svg and favicon-dark.svg. Local Inter variable font, SVG spring wordmark and locally drawn high-DPI ribbon landscape. `css/silk.css` and `js/silk.js` contain the new visual layer. The background draws only on the landing screen and on size changes.
- Search examples, Activity, pins, comparison, filters, keyboard shortcuts, card/table views, virtual scrolling and alphabetical jumps. `js/studio.js` adapts the hint to measured input width and avoids focusing the keyboard for touch examples. Use the results logo to reset to home or the floating arrow on long lists to edit the query.
- External search providers open only on user action. The service worker on HTTPS/localhost caches local assets and the embedded database; bump the cache name in `sw.js` for updates.

## Usage and data

Try `index.html?q=celebrex` or `index.html?avail=free&sort=name-asc&density=table`. Other parameters: `avail=paid`, `density=cards`, `sort=relevance|name-desc|price-asc|price-desc`, `f_class`, `f_form`, `f_authority`, `f_company`, `item=<id>` and `debug=data`. Operators include `under 50`, `over 20`, `class:cardio`, `auth:gp`, `form:tab`.

`index.html` contains the source data and core app. `js/search-engine.js` handles ranking, numeric-unit matching and indexing with local Fuse.js. Browser localStorage keys: `lxDataV3`, `pinnedItems`, `searchHistory`, `theme`, `lxSortMode`, `lxDensityMode`, `panelDockSides`, `preferredSearchEngine`. Storage is per browser profile and origin.

Refresh checks optional `data/formulary.json`, not published upstream or included here. For updates supply a reviewed file with `version`, `updated`, `paid` and `free` arrays, each row containing `name` and stable IDs to preserve pins. See `js/data-store.js` for fields. Without it the built-in data remains available.

## Before release

Verify mobile keyboards and screen readers, safe areas, dark mode, offline installation, deep links, search accuracy and performance on target devices. Only static dependency checks were made for this revision. App license: LICENSE. Inter: inter-license.txt. Fuse.js: Apache-2.0.
