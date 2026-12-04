# CharBase

Searchable database of biochar-vs-control comparisons compiled from the 26 global meta-analyses reviewed in
Schmidt et al. (2021), *GCB Bioenergy* 13:1708–1730, doi:10.1111/gcbb.12889. Hosted at https://charbase.aira-holding.de.

- `src/` — Vue 3 + Vuetify single-page app (Explore, Map, Meta-analyses, Studies, About & data)
- `public/data/` — compact JSON exported from the database (loaded in the browser; no backend)
- `public/downloads/` — `charbase.sqlite`, CSV/Parquet zip, data dictionary
- `pipeline/` — Python scripts that build the database from the meta-analysis supplements
- `test/` — server-side render smoke test (`npx vite build -c test/vite.ssr.config.js && node test/run-ssr.mjs`)
- `deploy/`, `.github/workflows/` — nginx config and CI deployment; see `DEPLOY.md`

Statistics in the browser: lnRR effects shown as % change; random-effects means use DerSimonian–Laird on rows with sampling variances.