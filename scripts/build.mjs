/**
 * Static Site Builder for This Is Gus Pro v2 (https://thisisguspro.com)
 * Round Table Certified Architecture:
 *   - Single-pass WebGL SDF 8-Tentacle Bioluminescent Octopus + Fluid Caustics engine (<60KB brotli budget enforced!)
 *   - Handcrafted SVG Octopus instant poster for 0ms LCP & prefers-reduced-motion fallback
 *   - Pre-rendered HTML, Person/Organization/WebSite/VideoObject JSON-LD, /llms.txt, /robots.txt, /sitemap.xml
 *   - All 6 verified EventFlow donation channels + live auto-synced YouTube ProTips RSS feed (zero API key!)
 */

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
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

// Iconic Cyan GusPro Octopus SVG Poster (0ms LCP + Reduced-Motion / No-WebGL Fallback)
const OCTO_POSTER_SVG = `<svg viewBox="0 0 260 260" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <radialGradient id="og" cx="50%" cy="38%" r="55%">
      <stop offset="0%" stop-color="#00f0d4"/>
      <stop offset="100%" stop-color="#007e76"/>
    </radialGradient>
  </defs>
  <path d="M130 34c-34 0-58 24-58 56 0 18 8 33 20 43-22 12-46 28-56 54 14-8 28-14 40-10-10 18-16 36-10 56 12-16 24-28 38-30-4 18-4 34 6 48 8-18 14-34 20-34s12 16 20 34c10-14 10-30 6-48 14 2 26 14 38 30 6-20 0-38-10-56 12-4 26 2 40 10-10-26-34-42-56-54 12-10 20-25 20-43 0-32-24-56-58-56z" fill="url(#og)" opacity="0.92"/>
  <ellipse cx="109" cy="96" rx="10" ry="12" fill="#e8fffc"/>
  <ellipse cx="151" cy="96" rx="10" ry="12" fill="#e8fffc"/>
  <circle cx="111" cy="98" r="5" fill="#040a12"/>
  <circle cx="153" cy="98" r="5" fill="#040a12"/>
</svg>`;

const OCTO_ICON_MINI = `<svg width="20" height="20" viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M32 8C20 8 12 17 12 28c0 6 3 11 7 14-6 4-11 9-13 15 4-2 8-3 11-2-2 4-3 7-1 9 4-4 7-7 11-7-1 4-1 7 2 9 2-4 3-7 3-7s1 3 3 7c3-2 3-5 2-9 4 0 7 3 11 7 2-2 1-5-1-9 3-1 7 0 11 2-2-6-7-11-13-15 4-3 7-8 7-14 0-11-8-20-20-20z" fill="currentColor"/><circle cx="25" cy="29" r="3" fill="#04070d"/><circle cx="39" cy="29" r="3" fill="#04070d"/></svg>`;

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
      headers: { "User-Agent": "ThisIsGusProBuilder/2.0 (+https://thisisguspro.com)" },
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
    return `<div class="fx-card" style="grid-column: 1 / -1;"><p class="donate-desc">No videos loaded yet. Visit the <a href="${esc(PLAYLIST_URL)}" target="_blank" rel="noopener noreferrer">YouTube ProTips playlist</a> directly.</p></div>`;
  }
  return videos
    .map(
      (v) => `
        <article class="fx-card video-card" data-tint="1.6">
          <div class="video-thumb-wrap">
            <img src="${esc(v.thumbnail)}" alt="${esc(v.title)}" loading="lazy" width="480" height="270" />
            <span class="play-chip">HD LESSON</span>
          </div>
          <div class="video-body">
            ${v.publishedAt ? `<div class="video-date">${esc(formatDate(v.publishedAt))}</div>` : ""}
            <h3 class="video-title">${esc(v.title)}</h3>
            <p class="video-desc">${esc(v.description || "Watch this lesson from the official This Is Gus Pro ProTips playlist.")}</p>
            <div class="card-actions">
              <button type="button" class="btn btn-primary btn-burst" data-video-id="${esc(v.id)}" data-video-title="${esc(v.title)}" data-i18n="watchHere">Watch Here</button>
              <a class="btn btn-secondary" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer" data-i18n="openYoutube">YouTube</a>
            </div>
          </div>
        </article>`
    )
    .join("\n");
}

function renderLegalPage({ title, pathSlug, heading, bodyHtml }) {
  return `<!doctype html>
<html lang="en" data-theme="dark">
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
<body style="background: var(--bg);">
  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="/"><span class="brand-mark">${OCTO_ICON_MINI}</span><span>This Is Gus Pro</span></a>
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

  if (source === "live_youtube_rss" && videos.length > 0) {
    fs.writeFileSync(
      path.join(SRC, "videos_cache.json"),
      JSON.stringify({ playlistId: PLAYLIST_ID, fetchedAt, videos }, null, 2),
      "utf-8"
    );
  }

  fs.copyFileSync(path.join(SRC, "styles.css"), path.join(DIST, "styles.css"));
  fs.copyFileSync(path.join(SRC, "app.js"), path.join(DIST, "app.js"));
  fs.copyFileSync(path.join(SRC, "kraken-sdf-engine.js"), path.join(DIST, "kraken-sdf-engine.js"));

  const metaVerify = [
    GSC_META ? `<meta name="google-site-verification" content="${esc(GSC_META)}" />` : "",
    BING_META ? `<meta name="msvalidate.01" content="${esc(BING_META)}" />` : "",
  ]
    .filter(Boolean)
    .join("\n  ");

  const indexHtml = `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>This Is Gus Pro — Official Lessons, ProTips Videos &amp; Creator Support</title>
  <meta name="description" content="Official hub for This Is Gus Pro (Gustavo): interactive WebGL studio featuring free ProTips &amp; University AI/tech lessons and verified creator support via Stripe, PayPal, PIX, Zelle, Cash App, or Venmo." />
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
  <canvas id="krakenCanvas" aria-hidden="true"></canvas>
  <div class="scroll-ribbon" aria-hidden="true"><div id="scrollRibbonBar" class="scroll-ribbon-bar"></div></div>

  <div class="page-shell">
    <header class="site-header">
      <div class="header-inner">
        <a class="brand" href="/">
          <span class="brand-mark">${OCTO_ICON_MINI}</span>
          <span>This Is Gus Pro</span>
        </a>
        <nav class="nav-links" aria-label="Primary navigation">
          <a href="#support" data-i18n="navSupport">Support Vault</a>
          <a href="#videos" data-i18n="navVideos">ProTips &amp; Lessons</a>
          <a href="#ecosystem" data-i18n="navEcosystem">Ecosystem</a>
        </nav>
        <div class="header-actions">
          <button id="langToggle" class="pill-btn" type="button" aria-label="Switch language">PT-BR</button>
          <button id="themeToggle" class="pill-btn" type="button" aria-label="Ink splash theme transition">Ink -&gt; Daylight</button>
        </div>
      </div>
    </header>

    <main class="wrap">
      <!-- Hero + Live GPU SDF Octopus Focal Stage -->
      <section class="hero">
        <div class="hero-grid">
          <div class="hero-copy">
            <div class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span><span data-i18n="heroEyebrow">Live GPU Bioluminescent Studio</span></div>
            <h1><span data-i18n="heroTitleLead">Practical AI, Tech &amp; Creator Lessons by </span><span class="h1-accent">GusPro</span></h1>
            <p class="lead" data-i18n="heroLead">
              Independent tutorials, University lessons, and creative-coded web systems built in public. Move your cursor to guide the octopus, watch the live ProTips playlist below, or support free lessons directly.
            </p>
            <div class="cta-row">
              <a class="btn btn-primary btn-burst" href="#videos" data-i18n="ctaWatch">Watch Latest Lessons</a>
              <a class="btn btn-secondary" href="#support" data-i18n="ctaSupport">Open Support Vault</a>
            </div>
          </div>

          <div id="heroStage" class="hero-stage" aria-label="Interactive Bioluminescent GusPro Octopus Stage">
            <div class="octo-poster">${OCTO_POSTER_SVG}</div>
            <div class="stage-strip">
              <div class="stage-links">
                <a href="https://www.youtube.com/@ThisIsGusPro" target="_blank" rel="noopener noreferrer">@ThisIsGusPro</a>
                <a href="https://discord.gg/XUmKqQUEhh" target="_blank" rel="noopener noreferrer">Discord</a>
                <a href="mailto:contact@thisisguspro.com">contact@thisisguspro.com</a>
              </div>
              <span class="stage-hint" data-i18n="stageHint">Interactive SDF Kraken — move, click &amp; scroll</span>
            </div>
          </div>
        </div>
      </section>

      <!-- 3D Tilt + Specular Spotlight Support Vault (All 6 Verified Channels) -->
      <section id="support" class="reveal" aria-labelledby="support-heading">
        <div class="sec-head">
          <div>
            <h2 id="support-heading" data-i18n="donateTitle">Support Vault — Verified Channels</h2>
            <p class="sec-sub" data-i18n="donateSub">Every handle below is real and verified across the US, Brazil, and worldwide. Hover any card and watch the creature react.</p>
          </div>
        </div>

        <div class="donate-grid">
          <div class="fx-card" data-tint="0.4">
            <div>
              <div class="donate-top">
                <h3 class="donate-title" data-i18n="stripeTitle">Card, Klarna &amp; Amazon Pay</h3>
                <span class="donate-badge">Global</span>
              </div>
              <p class="donate-desc" data-i18n="stripeDesc">Secure hosted Stripe checkout supporting credit/debit cards, Klarna, and Amazon Pay.</p>
            </div>
            <div class="card-actions">
              <a class="btn btn-primary btn-burst" href="${esc(DONATIONS.stripeUrl)}" target="_blank" rel="noopener noreferrer" data-i18n="stripeBtn">Open Stripe Checkout</a>
            </div>
          </div>

          <div class="fx-card" data-tint="1.4">
            <div>
              <div class="donate-top">
                <h3 class="donate-title" data-i18n="paypalTitle">PayPal</h3>
                <span class="donate-badge">Global</span>
              </div>
              <p class="donate-desc" data-i18n="paypalDesc">Direct international support via PayPal.me.</p>
            </div>
            <div class="card-actions">
              <a class="btn btn-primary btn-burst" href="${esc(DONATIONS.paypalUrl)}" target="_blank" rel="noopener noreferrer" data-i18n="paypalBtn">Donate via PayPal</a>
            </div>
          </div>

          <div class="fx-card" data-tint="0.9">
            <div>
              <div class="donate-top">
                <h3 class="donate-title" data-i18n="pixTitle">PIX (Brazil)</h3>
                <span class="donate-badge">BRL</span>
              </div>
              <p class="donate-desc" data-i18n="pixDesc">Instant zero-fee transfer from any Brazilian bank.</p>
              <div class="mono-box">${esc(DONATIONS.pixKey)}</div>
            </div>
            <div class="card-actions">
              <button type="button" class="btn btn-secondary btn-burst" data-copy="${esc(DONATIONS.pixKey)}" data-i18n="copyKey">Copy Key</button>
            </div>
          </div>

          <div class="fx-card" data-tint="1.2">
            <div>
              <div class="donate-top">
                <h3 class="donate-title" data-i18n="zelleTitle">Zelle (US Bank)</h3>
                <span class="donate-badge">USD</span>
              </div>
              <p class="donate-desc" data-i18n="zelleDesc">Instant bank-to-bank transfer inside the United States.</p>
              <div class="mono-box">${esc(DONATIONS.zelleEmail)}</div>
            </div>
            <div class="card-actions">
              <button type="button" class="btn btn-secondary btn-burst" data-copy="${esc(DONATIONS.zelleEmail)}" data-i18n="copyEmail">Copy Email</button>
            </div>
          </div>

          <div class="fx-card" data-tint="0.85">
            <div>
              <div class="donate-top">
                <h3 class="donate-title" data-i18n="cashAppTitle">Cash App</h3>
                <span class="donate-badge">USD</span>
              </div>
              <p class="donate-desc" data-i18n="cashAppDesc">Copy the cashtag or open Cash App directly.</p>
              <div class="mono-box">${esc(DONATIONS.cashAppTag)}</div>
            </div>
            <div class="card-actions">
              <button type="button" class="btn btn-secondary btn-burst" data-copy="${esc(DONATIONS.cashAppTag)}" data-i18n="copyTag">Copy Tag</button>
              <a class="btn btn-primary btn-burst" href="${esc(DONATIONS.cashAppUrl)}" target="_blank" rel="noopener noreferrer" data-i18n="cashAppOpen">Open Cash App</a>
            </div>
          </div>

          <div class="fx-card" data-tint="1.5">
            <div>
              <div class="donate-top">
                <h3 class="donate-title" data-i18n="venmoTitle">Venmo</h3>
                <span class="donate-badge">USD</span>
              </div>
              <p class="donate-desc" data-i18n="venmoDesc">Copy the handle or open Venmo directly.</p>
              <div class="mono-box">${esc(DONATIONS.venmoUser)}</div>
            </div>
            <div class="card-actions">
              <button type="button" class="btn btn-secondary btn-burst" data-copy="${esc(DONATIONS.venmoUser)}" data-i18n="copyUser">Copy Username</button>
              <a class="btn btn-primary btn-burst" href="${esc(DONATIONS.venmoUrl)}" target="_blank" rel="noopener noreferrer" data-i18n="venmoOpen">Open Venmo</a>
            </div>
          </div>
        </div>

        <p class="support-note" data-i18n="supportNote">
          Transparency notice: Contributions on thisisguspro.com directly fund free educational lessons, production tools, and independent hosting by Gustavo (This Is Gus Pro). These creator contributions are voluntary and not tax-deductible charitable donations.
        </p>
      </section>

      <!-- Auto-Synced GusPro Videos & University ProTips Cinema Deck -->
      <section id="videos" class="reveal" aria-labelledby="videos-heading">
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

      <!-- Official GusPro Ecosystem -->
      <section id="ecosystem" class="reveal" aria-labelledby="eco-heading">
        <div class="sec-head">
          <h2 id="eco-heading" data-i18n="ecoTitle">Official GusPro Ecosystem</h2>
        </div>
        <div class="eco-row">
          <a class="eco-chip" href="https://www.youtube.com/@ThisIsGusPro" target="_blank" rel="noopener noreferrer"><strong>YouTube</strong><span>@ThisIsGusPro</span></a>
          <a class="eco-chip" href="https://discord.gg/XUmKqQUEhh" target="_blank" rel="noopener noreferrer"><strong>Discord</strong><span>Community HQ</span></a>
          <a class="eco-chip" href="https://anime-universe-6921.myshopify.com" target="_blank" rel="noopener noreferrer"><strong>Anime Universe</strong><span>US &amp; Canada</span></a>
          <a class="eco-chip" href="https://animeuniverse3.lojavirtualnuvem.com.br" target="_blank" rel="noopener noreferrer"><strong>Anime Universe</strong><span>Loja Brasil</span></a>
          <a class="eco-chip" href="https://www.instagram.com/thisisguspro/" target="_blank" rel="noopener noreferrer"><strong>Instagram</strong><span>@thisisguspro</span></a>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="wrap footer-inner">
        <div>&copy; ${new Date().getFullYear()} This Is Gus Pro (Gustavo). Single-pass WebGL SDF architecture.</div>
        <div class="footer-links">
          <a href="/privacy.html">Privacy (CCPA / LGPD)</a>
          <a href="/terms.html">Terms of Use</a>
          <a href="/data-deletion.html">Data Deletion</a>
          <a href="/llms.txt">llms.txt</a>
          <a href="/sitemap.xml">Sitemap</a>
        </div>
      </div>
    </footer>
  </div>

  <!-- Accessible Cinema Modal -->
  <div id="videoModal" class="modal-backdrop" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="videoModalTitle">
    <div class="modal-box">
      <div class="modal-bar">
        <strong id="videoModalTitle">GusPro Video</strong>
        <button id="videoModalClose" type="button" class="pill-btn" aria-label="Close video player">Close (ESC)</button>
      </div>
      <iframe id="videoModalFrame" class="modal-frame" src="about:blank" title="This Is Gus Pro Video Player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
    </div>
  </div>

  <!-- Screen-Reader Friendly Liquid Toast -->
  <div class="gooey-stage">
    <div id="toast" class="toast" role="status" aria-live="polite">
      <span class="toast-drop" aria-hidden="true"></span>
      <span id="toastText"></span>
    </div>
  </div>

  <div id="cookieBar" class="cookie-bar" role="region" aria-label="Privacy notice">
    <span data-i18n="cookieText">Zero tracking cookies or third-party ad trackers are used on thisisguspro.com. Embedded YouTube videos use youtube-nocookie.com only when you click play.</span>
    <button id="cookieAccept" type="button" class="pill-btn" data-i18n="cookieOk">Got it</button>
  </div>

  <script type="module" src="/app.js"></script>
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
    JSON.stringify({ ok: true, service: "thisisguspro-v2-kraken", videos_count: videos.length, built_at: fetchedAt }, null, 2),
    "utf-8"
  );

  // Cyan Bioluminescent Octopus SVG Favicon
  const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#04070d"/><path d="M32 9C20 9 12 18 12 28c0 6 3 11 7 14-6 4-11 9-13 15 4-2 8-3 11-2-2 4-3 7-1 9 4-4 7-7 11-7-1 4-1 7 2 9 2-4 3-7 3-7s1 3 3 7c3-2 3-5 2-9 4 0 7 3 11 7 2-2 1-5-1-9 3-1 7 0 11 2-2-6-7-11-13-15 4-3 7-8 7-14 0-10-8-19-20-19z" fill="#00f0d4"/><circle cx="25" cy="29" r="3" fill="#04070d"/><circle cx="39" cy="29" r="3" fill="#04070d"/></svg>`;
  fs.writeFileSync(path.join(DIST, "favicon.svg"), faviconSvg, "utf-8");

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

  const videoLines = videos.map((v) => `- [${v.title}](${v.url}) (${formatDate(v.publishedAt) || "Published"})`).join("\n");
  const llmsTxt = `# This Is Gus Pro (${SITE_URL})

> Official creator hub, University video lessons (ProTips), and verified community support page for Gustavo (This Is Gus Pro).

## About
- **Creator:** Gustavo (This Is Gus Pro / GusPro)
- **Focus:** Practical AI workflows, tech tutorials, University video lessons, and independent bilingual (English / Portuguese) web projects and stores across the United States and Brazil.
- **Official Contact:** contact@thisisguspro.com / thisisguspro@gmail.com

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
        <p>This website stores only your optional language (EN/PT-BR), theme (Abyss/Daylight), and privacy notice dismissal locally in your browser's <code>localStorage</code>. All voluntary creator contributions occur directly on third-party payment platforms (Stripe, PayPal, Cash App, Venmo, PIX, or Zelle) under their respective privacy policies.</p>
        <h2>2. Embedded Video Privacy</h2>
        <p>YouTube lessons load using Google's privacy-enhanced domain (<code>youtube-nocookie.com</code>) only when you explicitly click to play a video.</p>
        <h2>3. Your CCPA/CPRA &amp; LGPD Rights</h2>
        <p>Under the California Consumer Privacy Act (CCPA/CPRA) and Brazil's Lei Geral de Protecao de Dados (LGPD, Law 13.709/2018), you may request access, correction, or deletion of any correspondence emailed to us at any time via our <a href="/data-deletion.html">Data Deletion page</a> or by emailing <a href="mailto:contact@thisisguspro.com">contact@thisisguspro.com</a>.</p>`,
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
        <p>Contributions sent via Stripe, PayPal, PIX, Zelle, Cash App, or Venmo are voluntary creator support payments funding free lessons and hosting. They are not tax-deductible charitable contributions. If you sent a contribution by mistake, email <a href="mailto:contact@thisisguspro.com">contact@thisisguspro.com</a> within 14 days with your transaction reference for assistance.</p>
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
        <p>If you have emailed us or made a contribution via Stripe or PayPal and want us to delete your email correspondence or support contact details from our records, click the button below or email <a href="mailto:contact@thisisguspro.com?subject=Data%20Deletion%20Request%20-%20thisisguspro.com">contact@thisisguspro.com</a>. Verified requests are processed within 15 days (LGPD) / 30 days (CCPA).</p>
        <p><a class="btn btn-primary" href="mailto:contact@thisisguspro.com?subject=Data%20Deletion%20Request%20-%20thisisguspro.com&body=Please%20delete%20any%20contact%20or%20correspondence%20data%20associated%20with%20my%20email%20address.">Send Data Deletion Request</a></p>`,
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

  // Round Table CI Size Budget Gate (Lady Antonella: MUST stay <= 60KB Brotli across core payload!)
  const coreFiles = ["index.html", "styles.css", "app.js", "kraken-sdf-engine.js"];
  let rawBytes = 0;
  let brotliBytes = 0;
  for (const f of coreFiles) {
    const buf = fs.readFileSync(path.join(DIST, f));
    rawBytes += buf.length;
    brotliBytes += zlib.brotliCompressSync(buf).length;
  }
  const maxBrotli = 60 * 1024;
  console.log(`BUILT thisisguspro.com v2 (Bioluminescent SDF Kraken) -> ${DIST}`);
  console.log(`  Videos synced: ${videos.length} (source: ${source})`);
  console.log(`  Core payload: ${(rawBytes / 1024).toFixed(1)} KB raw | ${(brotliBytes / 1024).toFixed(1)} KB brotli (budget <= 60.0 KB)`);
  if (brotliBytes > maxBrotli) {
    throw new Error(`ROUND TABLE BUDGET EXCEEDED: ${(brotliBytes / 1024).toFixed(1)} KB > 60.0 KB brotli!`);
  }
}

main().catch((err) => {
  console.error("BUILD FAILED:", err);
  process.exit(1);
});
