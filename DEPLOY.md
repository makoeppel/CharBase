# Deploying CharBase to charbase.aira-holding.de

CharBase is a static Vite/Vue 3 + Vuetify site, deployed exactly like aira-holding.de:
GitHub Actions builds `dist/` and rsyncs it over SSH (user `deploy`, secret `DEPLOY_KEY`) to the server.

| branch | served from | URL |
|---|---|---|
| `main` | `/var/www/charbase` | https://charbase.aira-holding.de |
| `dev` | `/var/www/charbase-dev` | (optional) https://charbase-dev.aira-holding.de |

## One-time setup

1. **DNS** — add a record for the subdomain pointing to the same server as aira-holding.de:
   `charbase  CNAME  aira-holding.de.` (or an `A`/`AAAA` record with the server's IP). Check with `dig +short charbase.aira-holding.de`.
2. **Server directories** (as root):
   ```sh
   mkdir -p /var/www/charbase /var/www/charbase-dev
   chown -R deploy:deploy /var/www/charbase /var/www/charbase-dev
   ```
3. **nginx**:
   ```sh
   cp deploy/nginx/charbase.aira-holding.de.conf /etc/nginx/sites-available/
   ln -s /etc/nginx/sites-available/charbase.aira-holding.de.conf /etc/nginx/sites-enabled/
   nginx -t && systemctl reload nginx
   ```
4. **TLS**: `certbot --nginx -d charbase.aira-holding.de` (add `-d charbase-dev.aira-holding.de` if you use the dev block).
5. **GitHub**: create a repository (e.g. `makoeppel/charbase`), push this folder, and add the secret `DEPLOY_KEY`
   (*Settings → Secrets and variables → Actions*). It can be the same private key as the aira-holding repo, as long as its
   public key is in `~deploy/.ssh/authorized_keys` on the server.
6. Push to `main` → the workflow `.github/workflows/charbase-build.yaml` builds and deploys.

## Local development

```sh
npm ci
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview
```

## Updating the data

The site reads `public/data/*.json` and offers `public/downloads/*`. They are generated from the CharBase SQLite database:

```sh
# in the CharBase workspace (contains charbase/raw, charbase/registry)
python pipeline/extract_all.py     # supplements -> charbase/extracted/
python pipeline/harmonise.py       # -> charbase/db/charbase.sqlite (+ csv/parquet)
python pipeline/export_web.py      # -> charbase-web/public/data + downloads
```
Commit the regenerated `public/data` and `public/downloads` files and push; the workflow redeploys.

## Checklist after the first deploy

- [ ] https://charbase.aira-holding.de loads, header shows *CharBase*
- [ ] /explore shows 6,643 comparisons with no filters
- [ ] Deep link (e.g. /meta-analyses/Borchard2019) works after a hard reload (SPA fallback)
- [ ] /map shows base-map tiles (CARTO / OpenStreetMap) and site markers
- [ ] Downloads on /about work (SQLite, zip, schema)
- [ ] Optional: link CharBase from aira-holding.de (navigation or blog post)