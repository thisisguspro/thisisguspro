# Cloudflare Pages, Custom Domain & $0 Email Routing Setup (`thisisguspro.com`)

## 1. Domain Registration (COMPLETED 2026-12-20)
- **Domain:** `thisisguspro.com` registered on Cloudflare Registrar (`CLEO.NS.CLOUDFLARE.COM`, `ZOE.NS.CLOUDFLARE.COM`).
- **Cloudflare Account:** `Thisisguspro@gmail.com's Account` (`52a02d9611aa0067f50bef0396a4472f`).
- **Zone ID:** `ea49dbe4ce3531ac5d15ecc010c3f8f9`.

## 2. Hosting — Cloudflare Pages (`$0/mo`, Unlimited Bandwidth, Never Sleeps)
- **GitHub Source:** `https://github.com/thisisguspro/thisisguspro` (`main`, `npm run build` -> `dist/`).
- **Pages Project:** `thisisguspro` (`https://thisisguspro.pages.dev`).
- **Custom Domains:** `https://thisisguspro.com` + `https://www.thisisguspro.com` (auto SSL + CNAME flattening).
- *(Backup Blueprint)* `render.yaml` is also included in the repo if you ever want a Render Static Site mirror.

## 3. `$0/mo` Cloudflare Email Routing (LIVE & ACTIVE 2026-12-20)
- **Destination:** `thisisguspro@gmail.com` (`Verified`).
- **Active Forwarding Rules:**
  - `contact@thisisguspro.com` -> `thisisguspro@gmail.com`
  - `gus@thisisguspro.com` -> `thisisguspro@gmail.com`
  - `hello@thisisguspro.com` -> `thisisguspro@gmail.com`
  - Catch-all (`*@thisisguspro.com`) -> `thisisguspro@gmail.com`
- **DNS Records Published:** 3 Cloudflare `MX` records (`route1/2/3.mx.cloudflare.net`), `DKIM` (`cf2024-1._domainkey`), and `SPF` (`v=spf1 include:_spf.mx.cloudflare.net ~all`).
- *(Optional later)* Upgrade to **Google Workspace Business Starter** (`$7.00/mo` annual / `$8.40/mo` monthly) only if you want native outbound sending from `@thisisguspro.com` directly inside Gmail.

## 4. Next SEO & AI Search Unlock (Logged in Antonella HQ Reminders)
1. **Google Search Console** (`https://search.google.com/search-console`): Add Domain Property `thisisguspro.com` -> Cloudflare 1-click DNS TXT verification -> submit `https://thisisguspro.com/sitemap.xml`.
2. **Bing Webmaster Tools** (`https://www.bing.com/webmasters` — feeds **ChatGPT Search & Copilot**): Import from Google Search Console -> submit `https://thisisguspro.com/sitemap.xml`.
3. **Refreshing Videos After New University Uploads:** Run `node scripts/build.mjs` and re-upload `dist` (or connect GitHub auto-deploy once you approve Cloudflare Pages GitHub App sudo mode).
