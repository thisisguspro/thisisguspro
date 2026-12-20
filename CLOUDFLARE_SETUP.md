# Cloudflare Registrar, Render Custom Domain & $0 Email Routing Setup (`thisisguspro.com`)

## 1. Register `thisisguspro.com` at Wholesale (~$10.44/yr)
1. Open Cloudflare Registrar: `https://dash.cloudflare.com/?to=/:account/domains/register`
2. Search **`thisisguspro.com`** (verified available via Verisign RDAP).
3. Complete checkout (~`$10.44/yr` ICANN wholesale — zero markup, free WHOIS privacy, free SSL).

## 2. Connect Render Static Site (`$0/mo`, Never Sleeps)
1. Push `projects/thisisguspro` to GitHub (`thisisguspro/thisisguspro`) and create a **Static Site** in Render from `render.yaml` (`Build Command: npm run build`, `Publish Directory: dist`).
2. In Render Dashboard -> `thisisguspro` -> **Settings -> Custom Domains**:
   - Add `thisisguspro.com` and `www.thisisguspro.com`.
3. In Cloudflare Dashboard -> `thisisguspro.com` -> **DNS -> Records**:
   - Add the `A` record (`@` -> Render IP, e.g., `216.24.57.1` — use the exact IP shown in Render) and `CNAME` (`www` -> `thisisguspro.onrender.com`).
   - Set SSL/TLS mode to **Full (strict)**.

## 3. Activate `$0/mo` Cloudflare Email Routing (`@thisisguspro.com` -> `thisisguspro@gmail.com`)
1. In Cloudflare Dashboard -> `thisisguspro.com` -> **Email -> Email Routing -> Get Started**.
2. Add Destination Address: **`thisisguspro@gmail.com`** (click the confirmation link in Gmail).
3. Create Custom Addresses forwarding straight to `thisisguspro@gmail.com`:
   - `contact@thisisguspro.com` -> `thisisguspro@gmail.com`
   - `gus@thisisguspro.com` -> `thisisguspro@gmail.com`
   - `hello@thisisguspro.com` -> `thisisguspro@gmail.com`
   - Optional: enable **Catch-all address** -> Forward to `thisisguspro@gmail.com`.
4. Cloudflare automatically publishes the required `MX` and `SPF` DNS records with 1 click.
5. *(Optional later)* If you want native outbound sending from `@thisisguspro.com` directly in Gmail without forwarding, upgrade anytime to **Google Workspace Business Starter** (`$7.00/mo` annual / `$8.40/mo` monthly).

## 4. Verify in Google Search Console & Bing Webmaster Tools (AI Search Unlock)
1. **Google Search Console** (`https://search.google.com/search-console`): Add Domain Property `thisisguspro.com` -> Cloudflare 1-click DNS TXT verification -> submit `https://thisisguspro.com/sitemap.xml`.
2. **Bing Webmaster Tools** (`https://www.bing.com/webmasters` — feeds **ChatGPT Search & Copilot**): Import straight from Google Search Console in 2 clicks -> submit `https://thisisguspro.com/sitemap.xml`.
3. **Auto-Refresh Videos on New YouTube Uploads:** Create a free Render Deploy Hook URL (`Settings -> Deploy Hook`) and trigger it automatically whenever Antonella posts a new University lesson to playlist `PLpV87mXdE8xgfGzU0kQpzdtcVjvgTladT`.
