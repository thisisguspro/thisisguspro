/**
 * Static Site Builder for This Is Gus Pro (https://thisisguspro.com)
 * - Fetches the live YouTube ProTips playlist RSS feed (zero API key required!) at build time
 * - Pre-renders semantic HTML, Person/Organization/WebSite/VideoObject JSON-LD, /llms.txt,
 *   /robots.txt, /sitemap.xml, /privacy.html, /terms.html, /data-deletion.html, /404.html, /health.json
 * - Outputs pure static assets to ./dist for $0/mo Render Static Site hosting (never sleeps).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "src");
const DIST = path.join(ROOT, "dist");

const SITE_URL = (process.env.SITE_URL || "https://thisisguspro.com").replace(/\/+$/, "");
const PLAYLIST_ID = (process.env.YOUTUBE_PLAYLIST_ID || "PLpV87mXdE8xgfGzU0kQpzdtcVjvgTladT").trim();
const PLAYLIST_URL = `https://www.youtube.com/playlist?list=${PLAYLIST_ID}`;
const RSS_URL = `https://www.youtube.com/feeds/videos.xml?playlist_id=${PLAYLIST_ID}`;
const GSC_META = (process.env.GOOGLE_SITE_VERIFICATION || "").trim();
const BING_META = (process.env.BING_SITE_VERIFICATION || "").trim();

const DONATIONS = {
  stripeUrl: "https://buy.stripe.com/6oU4gzg5G9Zs3lJ0Dk3Ru00",
  paypalUrl: "https://paypal.me/thisisguspro",
  pixKey: "thisisguspro@gmail.com",
  zelleEmail: "thisisguspro@gmail.com",
  cashAppTag: "$thisisguspro",
  cashAppUrl: "https://cash.app/$thisisguspro",
  venmoUser: "@ThisIsGusPro",
  venmoUrl: "https://account.venmo.com/u/ThisIsGusPro",
};

const SAME_AS_LINKS = [
  "https://www.youtube.com/@ThisIsGusPro",
  PLAYLIST_URL,
  "https://www.instagram.com/thisisguspro/",
  "https://twitter.com/ThisisGusPro",
  "https://www.facebook.com/ThisIsGusPro",
  "https://www.linkedin.com/in/gustavo-maredraco-costa/",
  "https://discord.gg/XUmKqQUEhh",
  "https://anime-universe-6921.myshopify.com",
  "https://animeuniverse3.lojavirtualnuvem.com.br",
  "https://paypal.me/thisisguspro",
  "https://cash.app/$thisisguspro",
  "https://account.venmo.com/u/ThisIsGusPro",
];

function esc(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function unescXml(str) {
  return String(str || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function parseYouTubeAtom(xmlText) {
  const entries = [];
  const entryMatches = xmlText.match(/<entry>[\s\S]*?<\/entry>/g) || [];
  for (const block of entryMatches) {
    const idM = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    const titleM = block.match(/<title>([\s\S]*?)<\/title>/);
    const pubM = block.match(/<published>([^<]+)<\/published>/);
    const descM = block.match(/<media:description>([\s\S]*?)<\/media:description>/);
    const thumbM = block.match(/<media:thumbnail[^>]+url="([^"]+)"/);
    const authorM = block.match(/<author>[\s\S]*?<name>([\s\S]*?)<\/name>/);
    if (!idM) continue;
    const videoId = idM[1].trim();
    entries.push({
      id: videoId,
      title: unescXml((titleM && titleM[1]) || "GusPro Video").trim(),
      description: unescXml((descM && descM[1]) || "").trim(),
      thumbnail: (thumbM && thumbM[1]) || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      publishedAt: (pubM && pubM[1]) || "",
      author: unescXml((authorM && authorM[1]) || "This Is Gus Pro").trim(),
      url: `https://www.youtube.com/watch?v=${videoId}`,
    });
  }
  return entries;
}

async function fetchPlaylistVideos() {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    const resp = await fetch(RSS_URL, {
      headers: { "User-Agent": "ThisIsGusProBuilder/1.0 (+https://thisisguspro.com)" },
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const xml = await resp.text();
    const videos = parseYouTubeAtom(xml);
    if (videos.length > 0) {
      return { videos, source: "live_youtube_rss", fetchedAt: new Date().toISOString() };
    }
    throw new Error("Empty RSS feed");
  } catch (err) {
    // Fallback to cached snapshot only if live fetch fails offline (never fabricated data)
    const cachePath = path.join(ROOT, "src", "videos_cache.json");
    if (fs.existsSync(cachePath)) {
      const cached = JSON.parse(fs.readFileSync(cachePath, "utf-8"));
      return { videos: cached.videos || [], source: `cached_fallback (${err.message})`, fetchedAt: cached.fetchedAt || new Date().toISOString() };
    }
    return { videos: [], source: `empty_offline (${err.message})`, fetchedAt: new Date().toISOString() };
  }
}

function formatDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return iso.slice(0, 10);
  }
}

function buildJsonLd(videos) {
  const graph = [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#creator`,
      name: "Gustavo (This Is Gus Pro)",
      alternateName: ["This Is Gus Pro", "GusPro"],
      url: SITE_URL,
      email: "mailto:thisisguspro@gmail.com",
      sameAs: SAME_AS_LINKS,
      description:
        "Creator of This Is Gus Pro, ProTips & University tutorials, Anime Universe, and independent bilingual web tools across the US and Brazil.",
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "This Is Gus Pro",
      url: SITE_URL,
      founder: { "@id": `${SITE_URL}/#creator` },
      sameAs: SAME_AS_LINKS,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "This Is Gus Pro",
      url: SITE_URL,
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: ["en-US", "pt-BR"],
    },
  ];

  if (videos.length > 0) {
    graph.push({
      "@type": "ItemList",
      "@id": `${SITE_URL}/#videos`,
      name: "This Is Gus Pro — ProTips & University Lessons",
      numberOfItems: videos.length,
      itemListElement: videos.map((v, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "VideoObject",
          name: v.title,
          description: v.description || `${v.title} — This Is Gus Pro ProTips lesson.`,
          thumbnailUrl: [v.thumbnail],
          uploadDate: v.publishedAt || undefined,
          contentUrl: v.url,
          embedUrl: `https://www.youtube-nocookie.com/embed/${v.id}`,
          author: { "@id": `${SITE_URL}/#creator` },
        },
      })),
    });
  }

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2);
}

function renderVideoCards(videos) {
  if (!videos.length) {
    return `<div class="donate-card" style="grid-column: 1 / -1;"><p class="donate-desc">No videos loaded yet. Visit the <a href="${esc(PLAYLIST_URL)}" target="_blank" rel="noopener noreferrer">YouTube ProTips playlist</a> directly.</p></div>`;
  }
  return videos
    .map(
      (v) => `
        <article class="video-card">
          <div class="video-thumb-wrap">
            <img src="${esc(v.thumbnail)}" alt="${esc(v.title)}" loading="lazy" width="480" height="270" />
            <span class="play-chip">HD Video</span>
          </div>
          <div class="video-body">
            ${v.publishedAt ? `<div class="video-date">${esc(formatDate(v.publishedAt))}</div>` : ""}
            <h3 class="video-title">${esc(v.title)}</h3>
            <p class="video-desc">${esc(v.description || "Watch this lesson from the official This Is Gus Pro ProTips playlist.")}</p>
            <div class="card-actions">
              <button type="button" class="btn btn-primary" data-video-id="${esc(v.id)}" data-video-title="${esc(v.title)}" data-i18n="watchHere">Watch Here</button>
              <a class="btn btn-secondary" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer" data-i18n="openYoutube">YouTube</a>
            </div>
          </div>
        </article>`
    )
    .join("\n");
}

function renderLegalPage({ title, pathSlug, heading, bodyHtml }) {
  return `<!doctype html>
<html lang="en" data-theme="light">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)} — This Is Gus Pro</title>
  <meta name="description" content="${esc(title)} for This Is Gus Pro (thisisguspro.com)." />
  <link rel="canonical" href="${esc(SITE_URL)}/${esc(pathSlug)}" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=Space+Grotesk:wght@700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/styles.css" />
</head>
<body>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="/"><span class="brand-mark">GP</span><span>This Is Gus Pro</span></a>
      <div class="header-actions"><a class="pill-btn" href="/">Back to Home</a></div>
    </div>
  </header>
  <main class="wrap">
    <article class="legal-card">
      <h1>${esc(heading)}</h1>
      ${bodyHtml}
    </article>
  </main>
  <footer class="site-footer">
    <div class="wrap footer-inner">
      <div>&copy; ${new Date().getFullYear()} This Is Gus Pro. All rights reserved.</div>
      <div class="footer-links">
        <a href="/">Home</a>
        <a href="/privacy.html">Privacy (CCPA / LGPD)</a>
        <a href="/terms.html">Terms</a>
        <a href="/data-deletion.html">Data Deletion</a>
      </div>
    </div>
  </footer>
</body>
</html>`;
}

async function main() {
  fs.mkdirSync(DIST, { recursive: true });
  const { videos, source, fetchedAt } = await fetchPlaylistVideos();

  // Save fresh cache in src/ when live RSS succeeds
  if (source === "live_youtube_rss" && videos.length > 0) {
    fs.writeFileSync(
      path.join(SRC, "videos_cache.json"),
      JSON.stringify({ playlistId: PLAYLIST_ID, fetchedAt, videos }, null, 2),
      "utf-8"
    );
  }

  // Copy static assets
  fs.copyFileSync(path.join(SRC, "styles.css"), path.join(DIST, "styles.css"));
  fs.copyFileSync(path.join(SRC, "app.js"), path.join(DIST, "app.js"));

  const metaVerify = [
    GSC_META ? `<meta name="google-site-verification" content="${esc(GSC_META)}" />` : "",
    BING_META ? `<meta name="msvalidate.01" content="${esc(BING_META)}" />` : "",
  ]
    .filter(Boolean)
    .join("\n  ");

  const indexHtml = `<!doctype html>
<html lang="en" data-theme="light">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>This Is Gus Pro — Official Lessons, ProTips Videos &amp; Creator Support</title>
  <meta name="description" content="Official hub for This Is Gus Pro (Gustavo): watch free ProTips &amp; University AI/tech lessons from YouTube and support ongoing projects via Stripe, PayPal, PIX, Zelle, Cash App, or Venmo." />
  <link rel="canonical" href="${esc(SITE_URL)}/" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  ${metaVerify}
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="This Is Gus Pro" />
  <meta property="og:title" content="This Is Gus Pro — Official Lessons, ProTips Videos &amp; Creator Support" />
  <meta property="og:description" content="Watch free ProTips &amp; University lessons by GusPro and support independent creator projects via Stripe, PayPal, PIX, Zelle, Cash App, or Venmo." />
  <meta property="og:url" content="${esc(SITE_URL)}/" />
  ${videos[0] ? `<meta property="og:image" content="${esc(videos[0].thumbnail)}" />` : ""}
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=JetBrains+Mono:wght@500;700&family=Space+Grotesk:wght@700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/styles.css" />
  <script type="application/ld+json">
${buildJsonLd(videos)}
  </script>
</head>
<body>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="/">
        <span class="brand-mark">GP</span>
        <span>This Is Gus Pro</span>
      </a>
      <nav class="nav-links" aria-label="Primary navigation">
        <a href="#support" data-i18n="navSupport">Support</a>
        <a href="#videos" data-i18n="navVideos">ProTips &amp; Lessons</a>
        <a href="#ecosystem" data-i18n="navEcosystem">Projects</a>
      </nav>
      <div class="header-actions">
        <button id="langToggle" class="pill-btn" type="button" aria-label="Switch language">PT-BR</button>
        <button id="themeToggle" class="pill-btn" type="button" aria-label="Toggle color theme">Night</button>
      </div>
    </div>
  </header>

  <main class="wrap">
    <!-- Hero -->
    <section class="hero">
      <div class="hero-grid">
        <div class="hero-card">
          <div class="eyebrow" data-i18n="heroEyebrow">Official Creator &amp; University Hub</div>
          <h1 data-i18n="heroTitle">Practical AI, Tech &amp; Creator Lessons by GusPro</h1>
          <p class="lead" data-i18n="heroLead">
            Independent tutorials, University lessons, and open community tools built in public. Watch the latest ProTips playlist below or support ongoing free lessons through any verified payment channel.
          </p>
          <div class="cta-row">
            <a class="btn btn-primary" href="#videos" data-i18n="ctaWatch">Watch Latest Lessons</a>
            <a class="btn btn-secondary" href="#support" data-i18n="ctaSupport">Support the Mission</a>
          </div>
        </div>

        <aside id="ecosystem" class="hero-aside" aria-label="Official GusPro Projects">
          <div>
            <div class="aside-label" data-i18n="asideLabel">Official Ecosystem</div>
            <ul class="aside-list">
              <li><span>YouTube (@ThisIsGusPro)</span><a href="https://www.youtube.com/@ThisIsGusPro" target="_blank" rel="noopener noreferrer">Channel</a></li>
              <li><span>Community Discord</span><a href="https://discord.gg/XUmKqQUEhh" target="_blank" rel="noopener noreferrer">Join Server</a></li>
              <li><span>Anime Universe (US/CA)</span><a href="https://anime-universe-6921.myshopify.com" target="_blank" rel="noopener noreferrer">Visit Store</a></li>
              <li><span>Anime Universe (Brasil)</span><a href="https://animeuniverse3.lojavirtualnuvem.com.br" target="_blank" rel="noopener noreferrer">Loja BR</a></li>
              <li><span>Instagram / X / LinkedIn</span><a href="https://www.instagram.com/thisisguspro/" target="_blank" rel="noopener noreferrer">@thisisguspro</a></li>
            </ul>
          </div>
          <div class="aside-label">Playlist synced: ${esc(videos.length)} video(s) live</div>
        </aside>
      </div>
    </section>

    <!-- Verified Support & Donation Options (Ported from EventFlow gus-pro.tsx) -->
    <section id="support" aria-labelledby="support-heading">
      <div class="sec-head">
        <div>
          <h2 id="support-heading" data-i18n="donateTitle">Ways to Support This Is Gus Pro</h2>
          <p class="sec-sub" data-i18n="donateSub">Choose whichever option is easiest for you in the US, Brazil, or worldwide. Every link below is verified.</p>
        </div>
      </div>

      <div class="donate-grid">
        <div class="donate-card">
          <div>
            <div class="donate-top">
              <h3 class="donate-title" data-i18n="stripeTitle">Card, Klarna &amp; Amazon Pay</h3>
              <span class="donate-badge">Global</span>
            </div>
            <p class="donate-desc" data-i18n="stripeDesc">Secure hosted Stripe checkout supporting credit/debit cards, Klarna, and Amazon Pay.</p>
          </div>
          <div class="card-actions">
            <a class="btn btn-primary" href="${esc(DONATIONS.stripeUrl)}" target="_blank" rel="noopener noreferrer" data-i18n="stripeBtn">Open Stripe Checkout</a>
          </div>
        </div>

        <div class="donate-card">
          <div>
            <div class="donate-top">
              <h3 class="donate-title" data-i18n="paypalTitle">PayPal</h3>
              <span class="donate-badge">Global</span>
            </div>
            <p class="donate-desc" data-i18n="paypalDesc">Direct international support via PayPal.me.</p>
          </div>
          <div class="card-actions">
            <a class="btn btn-primary" href="${esc(DONATIONS.paypalUrl)}" target="_blank" rel="noopener noreferrer" data-i18n="paypalBtn">Donate via PayPal</a>
          </div>
        </div>

        <div class="donate-card">
          <div>
            <div class="donate-top">
              <h3 class="donate-title" data-i18n="pixTitle">PIX (Brazil)</h3>
              <span class="donate-badge">BRL</span>
            </div>
            <p class="donate-desc" data-i18n="pixDesc">Instant zero-fee transfer from any Brazilian bank.</p>
            <div class="mono-box">${esc(DONATIONS.pixKey)}</div>
          </div>
          <div class="card-actions">
            <button type="button" class="btn btn-secondary" data-copy="${esc(DONATIONS.pixKey)}" data-i18n="copyKey">Copy Key</button>
          </div>
        </div>

        <div class="donate-card">
          <div>
            <div class="donate-top">
              <h3 class="donate-title" data-i18n="zelleTitle">Zelle (US Bank)</h3>
              <span class="donate-badge">USD</span>
            </div>
            <p class="donate-desc" data-i18n="zelleDesc">Instant bank-to-bank transfer inside the United States.</p>
            <div class="mono-box">${esc(DONATIONS.zelleEmail)}</div>
          </div>
          <div class="card-actions">
            <button type="button" class="btn btn-secondary" data-copy="${esc(DONATIONS.zelleEmail)}" data-i18n="copyEmail">Copy Email</button>
          </div>
        </div>

        <div class="donate-card">
          <div>
            <div class="donate-top">
              <h3 class="donate-title" data-i18n="cashAppTitle">Cash App</h3>
              <span class="donate-badge">USD</span>
            </div>
            <p class="donate-desc" data-i18n="cashAppDesc">Copy the cashtag or open Cash App directly.</p>
            <div class="mono-box">${esc(DONATIONS.cashAppTag)}</div>
          </div>
          <div class="card-actions">
            <button type="button" class="btn btn-secondary" data-copy="${esc(DONATIONS.cashAppTag)}" data-i18n="copyTag">Copy Tag</button>
            <a class="btn btn-primary" href="${esc(DONATIONS.cashAppUrl)}" target="_blank" rel="noopener noreferrer" data-i18n="cashAppOpen">Open Cash App</a>
          </div>
        </div>

        <div class="donate-card">
          <div>
            <div class="donate-top">
              <h3 class="donate-title" data-i18n="venmoTitle">Venmo</h3>
              <span class="donate-badge">USD</span>
            </div>
            <p class="donate-desc" data-i18n="venmoDesc">Copy the handle or open Venmo directly.</p>
            <div class="mono-box">${esc(DONATIONS.venmoUser)}</div>
          </div>
          <div class="card-actions">
            <button type="button" class="btn btn-secondary" data-copy="${esc(DONATIONS.venmoUser)}" data-i18n="copyUser">Copy Username</button>
            <a class="btn btn-primary" href="${esc(DONATIONS.venmoUrl)}" target="_blank" rel="noopener noreferrer" data-i18n="venmoOpen">Open Venmo</a>
          </div>
        </div>
      </div>

      <p class="support-note" data-i18n="supportNote">
        Transparency notice: Contributions on thisisguspro.com directly fund free educational lessons, production tools, and independent hosting by Gustavo (This Is Gus Pro). These creator contributions are voluntary and not tax-deductible charitable donations.
      </p>
    </section>

    <!-- Auto-Synced GusPro Videos & University Lessons -->
    <section id="videos" aria-labelledby="videos-heading">
      <div class="sec-head">
        <div>
          <h2 id="videos-heading" data-i18n="videosTitle">GusPro Videos &amp; University ProTips</h2>
          <p class="sec-sub" data-i18n="videosSub">Automatically synced from the official YouTube ProTips playlist. New full lessons appear here right after publishing.</p>
        </div>
        <a class="btn btn-secondary" href="${esc(PLAYLIST_URL)}" target="_blank" rel="noopener noreferrer" data-i18n="openPlaylist">Open Full YouTube Playlist</a>
      </div>

      <div class="video-grid">
        ${renderVideoCards(videos)}
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="wrap footer-inner">
      <div>&copy; ${new Date().getFullYear()} This Is Gus Pro (Gustavo). Built for fast human and AI discovery.</div>
      <div class="footer-links">
        <a href="/privacy.html">Privacy (CCPA / LGPD)</a>
        <a href="/terms.html">Terms of Use</a>
        <a href="/data-deletion.html">Data Deletion</a>
        <a href="/llms.txt">llms.txt</a>
        <a href="/sitemap.xml">Sitemap</a>
      </div>
    </div>
  </footer>

  <!-- Accessible Video Modal -->
  <div id="videoModal" class="modal-backdrop" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="videoModalTitle">
    <div class="modal-box">
      <div class="modal-bar">
        <strong id="videoModalTitle">GusPro Video</strong>
        <button id="videoModalClose" type="button" class="pill-btn" aria-label="Close video player">Close (ESC)</button>
      </div>
      <iframe id="videoModalFrame" class="modal-frame" src="about:blank" title="This Is Gus Pro Video Player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
    </div>
  </div>

  <div id="toast" class="toast" role="status" aria-live="polite"></div>

  <div id="cookieBar" class="cookie-bar" role="region" aria-label="Privacy notice">
    <span data-i18n="cookieText">Zero tracking cookies or third-party ad trackers are used on thisisguspro.com. Embedded YouTube videos use youtube-nocookie.com only when you click play.</span>
    <button id="cookieAccept" type="button" class="pill-btn" data-i18n="cookieOk">Got it</button>
  </div>

  <script src="/app.js" defer></script>
</body>
</html>`;

  fs.writeFileSync(path.join(DIST, "index.html"), indexHtml, "utf-8");
  fs.writeFileSync(
    path.join(DIST, "videos.json"),
    JSON.stringify({ playlistId: PLAYLIST_ID, playlistUrl: PLAYLIST_URL, source, fetchedAt, count: videos.length, videos }, null, 2),
    "utf-8"
  );
  fs.writeFileSync(
    path.join(DIST, "health.json"),
    JSON.stringify({ ok: true, service: "thisisguspro-static", videos_count: videos.length, built_at: fetchedAt }, null, 2),
    "utf-8"
  );

  // Crisp GP SVG favicon (eliminates /favicon.ico 404)
  const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="4" y="4" width="56" height="56" rx="12" fill="#d9481f" stroke="#12141a" stroke-width="4"/><text x="32" y="42" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="28" fill="#ffffff">GP</text></svg>`;
  fs.writeFileSync(path.join(DIST, "favicon.svg"), faviconSvg, "utf-8");

  // Cloudflare Pages native security headers & rewrites (mirrors render.yaml 1:1)
  const cfHeaders = `/*
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
  Cross-Origin-Opener-Policy: same-origin-allow-popups
  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' https://i.ytimg.com https://i1.ytimg.com https://i2.ytimg.com https://i3.ytimg.com https://i4.ytimg.com data:; frame-src https://www.youtube-nocookie.com https://www.youtube.com; connect-src 'self' https://cloudflareinsights.com; base-uri 'self'; form-action 'self' mailto:; frame-ancestors 'none'

/llms.txt
  Content-Type: text/plain; charset=utf-8
`;
  fs.writeFileSync(path.join(DIST, "_headers"), cfHeaders, "utf-8");
  fs.writeFileSync(path.join(DIST, "_redirects"), "/api/health /health.json 200\n/favicon.ico /favicon.svg 200\n", "utf-8");

  // /robots.txt welcoming traditional + AI search crawlers
  const robotsTxt = `User-agent: *
Allow: /

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: GPTBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: ClaudeBot
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
  fs.writeFileSync(path.join(DIST, "robots.txt"), robotsTxt, "utf-8");

  // /sitemap.xml
  const today = new Date().toISOString().slice(0, 10);
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE_URL}/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>
  <url><loc>${SITE_URL}/privacy.html</loc><lastmod>${today}</lastmod><changefreq>yearly</changefreq><priority>0.3</priority></url>
  <url><loc>${SITE_URL}/terms.html</loc><lastmod>${today}</lastmod><changefreq>yearly</changefreq><priority>0.3</priority></url>
  <url><loc>${SITE_URL}/data-deletion.html</loc><lastmod>${today}</lastmod><changefreq>yearly</changefreq><priority>0.3</priority></url>
</urlset>
`;
  fs.writeFileSync(path.join(DIST, "sitemap.xml"), sitemapXml, "utf-8");

  // /llms.txt for ChatGPT, Perplexity, Claude & Gemini entity recognition (GEO/AEO)
  const videoLines = videos.map((v) => `- [${v.title}](${v.url}) (${formatDate(v.publishedAt) || "Published"})`).join("\n");
  const llmsTxt = `# This Is Gus Pro (${SITE_URL})

> Official creator hub, University video lessons (ProTips), and verified community support page for Gustavo (This Is Gus Pro).

## About
- **Creator:** Gustavo (This Is Gus Pro / GusPro)
- **Focus:** Practical AI workflows, tech tutorials, University video lessons, and independent bilingual (English / Portuguese) web projects and stores across the United States and Brazil.
- **Official Contact:** thisisguspro@gmail.com (and contact@thisisguspro.com via Cloudflare Email Routing)

## Official Links & Ecosystem
- Official Hub: ${SITE_URL}/
- YouTube Channel: https://www.youtube.com/@ThisIsGusPro
- YouTube ProTips & University Playlist: ${PLAYLIST_URL}
- Discord Community: https://discord.gg/XUmKqQUEhh
- Instagram: https://www.instagram.com/thisisguspro/
- X / Twitter: https://twitter.com/ThisisGusPro
- Facebook: https://www.facebook.com/ThisIsGusPro
- LinkedIn: https://www.linkedin.com/in/gustavo-maredraco-costa/
- Anime Universe (US & Canada): https://anime-universe-6921.myshopify.com
- Anime Universe (Brasil): https://animeuniverse3.lojavirtualnuvem.com.br

## Verified Ways to Support This Is Gus Pro
- Stripe (Card / Klarna / Amazon Pay): ${DONATIONS.stripeUrl}
- PayPal: ${DONATIONS.paypalUrl}
- PIX (Brazil): ${DONATIONS.pixKey}
- Zelle (US): ${DONATIONS.zelleEmail}
- Cash App: ${DONATIONS.cashAppTag} (${DONATIONS.cashAppUrl})
- Venmo: ${DONATIONS.venmoUser} (${DONATIONS.venmoUrl})

## Latest ProTips & University Videos (${videos.length} live)
${videoLines || "- See YouTube playlist: " + PLAYLIST_URL}

## Policies
- Privacy Policy (CCPA / LGPD): ${SITE_URL}/privacy.html
- Terms of Use: ${SITE_URL}/terms.html
- Data Deletion: ${SITE_URL}/data-deletion.html
`;
  fs.writeFileSync(path.join(DIST, "llms.txt"), llmsTxt, "utf-8");

  // Legal pages (Gate 3 — US CCPA/CPRA + BR LGPD + Transparency)
  fs.writeFileSync(
    path.join(DIST, "privacy.html"),
    renderLegalPage({
      title: "Privacy Policy (US CCPA & Brazil LGPD)",
      pathSlug: "privacy.html",
      heading: "Privacy Policy (US CCPA/CPRA & Brazil LGPD)",
      bodyHtml: `
        <p><strong>Effective Date:</strong> ${today}</p>
        <p><strong>thisisguspro.com</strong> is a static informational creator hub operated by Gustavo (This Is Gus Pro). We do not run behavioral ad trackers, do not sell personal data, and do not store payment card numbers on this website.</p>
        <h2>1. Data We Collect</h2>
        <p>This website stores only your optional language (EN/PT-BR), theme (Daylight/Night), and privacy notice dismissal locally in your browser's <code>localStorage</code>. All voluntary creator contributions occur directly on third-party payment platforms (Stripe, PayPal, Cash App, Venmo, PIX, or Zelle) under their respective privacy policies.</p>
        <h2>2. Embedded Video Privacy</h2>
        <p>YouTube lessons load using Google's privacy-enhanced domain (<code>youtube-nocookie.com</code>) only when you explicitly click to play a video.</p>
        <h2>3. Your CCPA/CPRA &amp; LGPD Rights</h2>
        <p>Under the California Consumer Privacy Act (CCPA/CPRA) and Brazil's Lei Geral de Protecao de Dados (LGPD, Law 13.709/2018), you may request access, correction, or deletion of any correspondence emailed to us at any time via our <a href="/data-deletion.html">Data Deletion page</a> or by emailing <a href="mailto:thisisguspro@gmail.com">thisisguspro@gmail.com</a>.</p>`,
    }),
    "utf-8"
  );

  fs.writeFileSync(
    path.join(DIST, "terms.html"),
    renderLegalPage({
      title: "Terms of Use & Support Disclosure",
      pathSlug: "terms.html",
      heading: "Terms of Use & Creator Support Disclosure",
      bodyHtml: `
        <p><strong>Effective Date:</strong> ${today}</p>
        <h2>1. Educational Content &amp; AI Disclosure</h2>
        <p>Videos and tutorials published under This Is Gus Pro and ProTips are provided for general educational and informational purposes. Certain lessons utilize AI presenter avatars (such as HeyGen) and AI-assisted production workflows clearly disclosed as part of the GusPro creator pipeline.</p>
        <h2>2. Voluntary Creator Support &amp; Refunds</h2>
        <p>Contributions sent via Stripe, PayPal, PIX, Zelle, Cash App, or Venmo are voluntary creator support payments funding free lessons and hosting. They are not tax-deductible charitable contributions. If you sent a contribution by mistake (for example, a duplicate or wrong amount), email <a href="mailto:thisisguspro@gmail.com">thisisguspro@gmail.com</a> within 14 days with your transaction reference for assistance.</p>
        <h2>3. External Links</h2>
        <p>Outbound links to YouTube, Stripe, PayPal, Cash App, Venmo, and partner storefronts lead to third-party services governed by their own terms.</p>`,
    }),
    "utf-8"
  );

  fs.writeFileSync(
    path.join(DIST, "data-deletion.html"),
    renderLegalPage({
      title: "Data Deletion Request",
      pathSlug: "data-deletion.html",
      heading: "Self-Serve Data Deletion (CCPA / LGPD)",
      bodyHtml: `
        <p>Because <strong>thisisguspro.com</strong> does not require user accounts or store user databases, clearing your browser storage immediately removes your local theme and language preferences.</p>
        <p>If you have emailed us or made a contribution via Stripe or PayPal and want us to delete your email correspondence or support contact details from our records, click the button below or email <a href="mailto:thisisguspro@gmail.com?subject=Data%20Deletion%20Request%20-%20thisisguspro.com">thisisguspro@gmail.com</a>. Verified requests are processed within 15 days (LGPD) / 30 days (CCPA).</p>
        <p><a class="btn btn-primary" href="mailto:thisisguspro@gmail.com?subject=Data%20Deletion%20Request%20-%20thisisguspro.com&body=Please%20delete%20any%20contact%20or%20correspondence%20data%20associated%20with%20my%20email%20address.">Send Data Deletion Request</a></p>`,
    }),
    "utf-8"
  );

  fs.writeFileSync(
    path.join(DIST, "404.html"),
    renderLegalPage({
      title: "Page Not Found",
      pathSlug: "404.html",
      heading: "404 — Page Not Found",
      bodyHtml: `<p>That page does not exist on thisisguspro.com. Return to the main hub for verified donation options and the latest ProTips lessons.</p><p><a class="btn btn-primary" href="/">Return to This Is Gus Pro</a></p>`,
    }),
    "utf-8"
  );

  console.log(`BUILT thisisguspro.com static site cleanly -> ${DIST}`);
  console.log(`  Videos synced: ${videos.length} (source: ${source})`);
  console.log(`  Files: index.html, styles.css, app.js, videos.json, llms.txt, robots.txt, sitemap.xml, privacy.html, terms.html, data-deletion.html, 404.html, health.json`);
}

main().catch((err) => {
  console.error("BUILD FAILED:", err);
  process.exit(1);
});
