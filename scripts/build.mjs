/**
 * Static Site Builder for ThisIsGusPro (https://thisisguspro.com)
 * Round Table Certified Architecture (rt_guspro_v2_51c638 & rt_5ce3d502ac):
 *   - Single-pass WebGL SDF 8-Tentacle Octopus + Fluid Caustics engine (<= 60KB brotli core budget)
 *   - Bilingual EN & PT-BR YouTube Playlist Ingestion (YouTube Data API v3 primary + RSS cumulative cache backup)
 *   - Lazy-loaded per-language search indexes (videos.en.json / videos.pt.json <= 40KB brotli each)
 *   - Individual static SEO video pages (/en/v/<id>/ & /pt-br/v/<id>/) with VideoObject JSON-LD
 *   - All 6 verified creator support channels, /llms.txt, /robots.txt, /sitemap.xml, OWASP _headers
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

function shortHash(buf) {
  return crypto.createHash("sha1").update(buf).digest("hex").slice(0, 8);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "src");
const DIST = path.join(ROOT, "dist");

const SITE_URL = (process.env.SITE_URL || "https://thisisguspro.com").replace(/\/+$/, "");
const YOUTUBE_API_KEY = (process.env.YOUTUBE_API_KEY || "").trim();
const PLAYLIST_EN_ID = (
  process.env.YOUTUBE_PLAYLIST_EN_ID ||
  process.env.YOUTUBE_PLAYLIST_ID ||
  "PLpV87mXdE8xgfGzU0kQpzdtcVjvgTladT"
).trim();
const PLAYLIST_PT_ID = (process.env.YOUTUBE_PLAYLIST_PT_ID || "PLIQ2gCVWdEsc").trim();

const PLAYLIST_EN_URL = PLAYLIST_EN_ID
  ? `https://www.youtube.com/playlist?list=${PLAYLIST_EN_ID}`
  : "https://www.youtube.com/@ThisIsGusPro/playlists";
const PLAYLIST_PT_URL = PLAYLIST_PT_ID
  ? `https://www.youtube.com/playlist?list=${PLAYLIST_PT_ID}`
  : "https://www.youtube.com/@ThisIsGusPro/playlists";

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
  PLAYLIST_EN_URL,
  ...(PLAYLIST_PT_ID ? [PLAYLIST_PT_URL] : []),
  "https://www.instagram.com/thisisguspro/",
  "https://twitter.com/ThisisGusPro",
  "https://www.facebook.com/ThisIsGusPro",
  "https://www.linkedin.com/in/gustavo-maredraco-costa/",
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

const SEARCH_ICON_SVG = `<svg class="video-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>`;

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

function normalizeSearch(text) {
  return String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function splitCamel(str) {
  return String(str || "").replace(/([a-z])([A-Z])/g, "$1 $2");
}

function extractHashtags(raw) {
  const found = String(raw || "").match(/#[A-Za-z0-9_\u00C0-\u024F]+/g) || [];
  const seen = new Set();
  const out = [];
  for (const h of found) {
    const clean = h.replace(/^#/, "").trim();
    const key = normalizeSearch(clean);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(splitCamel(clean));
  }
  return out;
}

function extractChapters(raw) {
  const lines = String(raw || "").split(/\r?\n/);
  const chapters = [];
  for (const line of lines) {
    const m = line.trim().match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s*[-–—|]?\s*(.+)$/);
    if (!m) continue;
    const title = m[2].trim();
    if (!title || /discord/i.test(title)) continue;
    chapters.push({ time: m[1], title });
  }
  return chapters;
}

function cleanVideoDescription(raw) {
  const lines = String(raw || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => {
      if (!l) return false;
      if (/discord/i.test(l)) return false;
      if (/^https?:\/\/\S+$/i.test(l)) return false;
      if (/^(visit our site|follow us|subscribe|join our)/i.test(l)) return false;
      if (/^(#\S+[\s,]*)+$/.test(l)) return false;
      if (/^\d{1,2}:\d{2}(?::\d{2})?\s/.test(l)) return false;
      return true;
    });
  return lines.join(" ").trim();
}

function firstTwoSentences(text) {
  const s = String(text || "").trim();
  if (!s) return "";
  const parts = s.match(/[^.!?]+[.!?]*/g) || [s];
  return parts.slice(0, 2).join(" ").trim().slice(0, 320);
}

function dedupeWords(str) {
  const seen = new Set();
  const out = [];
  for (const w of normalizeSearch(str).split(" ")) {
    if (!w || seen.has(w)) continue;
    seen.add(w);
    out.push(w);
  }
  return out.join(" ");
}

function enrichVideo(raw, lang) {
  const fullDesc = String(raw.rawDescription ?? raw.description ?? "");
  const cleanSummary = firstTwoSentences(cleanVideoDescription(fullDesc));
  const chapters = Array.isArray(raw.chapters) && raw.chapters.length ? raw.chapters : extractChapters(fullDesc);
  const hashtags = Array.isArray(raw.hashtags) && raw.hashtags.length ? raw.hashtags : extractHashtags(fullDesc);
  const studioTags = Array.isArray(raw.tags) ? raw.tags.map((t) => String(t).trim()).filter(Boolean) : [];

  const titleNorm = normalizeSearch(raw.title);
  const chaptersNorm = normalizeSearch(chapters.map((c) => c.title).join(" "));
  const tagsNorm = dedupeWords([...hashtags, ...studioTags].join(" "));
  const summaryNorm = normalizeSearch(cleanSummary);

  return {
    id: String(raw.id || "").trim(),
    lang,
    title: String(raw.title || "ThisIsGusPro Lesson").trim(),
    description: cleanSummary,
    thumbnail: raw.thumbnail || `https://i.ytimg.com/vi/${raw.id}/hqdefault.jpg`,
    publishedAt: raw.publishedAt || "",
    duration: raw.duration || "",
    chapters,
    url: `https://www.youtube.com/watch?v=${raw.id}`,
    searchTitle: titleNorm,
    searchChapters: chaptersNorm,
    searchTags: tagsNorm,
    searchDesc: summaryNorm,
  };
}

function parseYouTubeAtom(xmlText, lang) {
  const entries = [];
  const entryMatches = xmlText.match(/<entry>[\s\S]*?<\/entry>/g) || [];
  for (const block of entryMatches) {
    const idM = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    const titleM = block.match(/<title>([\s\S]*?)<\/title>/);
    const pubM = block.match(/<published>([^<]+)<\/published>/);
    const descM = block.match(/<media:description>([\s\S]*?)<\/media:description>/);
    const thumbM = block.match(/<media:thumbnail[^>]+url="([^"]+)"/);
    if (!idM) continue;
    const videoId = idM[1].trim();
    entries.push(
      enrichVideo(
        {
          id: videoId,
          title: unescXml((titleM && titleM[1]) || "ThisIsGusPro Lesson").trim(),
          rawDescription: unescXml((descM && descM[1]) || ""),
          thumbnail: (thumbM && thumbM[1]) || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          publishedAt: (pubM && pubM[1]) || "",
          tags: [],
        },
        lang
      )
    );
  }
  return entries;
}

async function fetchViaYouTubeDataApi(playlistId, lang) {
  if (!YOUTUBE_API_KEY || !playlistId) return null;
  const videoIds = [];
  let pageToken = "";
  for (let page = 0; page < 20; page++) {
    const u = new URL("https://www.googleapis.com/youtube/v3/playlistItems");
    u.searchParams.set("part", "contentDetails,status");
    u.searchParams.set("playlistId", playlistId);
    u.searchParams.set("maxResults", "50");
    u.searchParams.set("key", YOUTUBE_API_KEY);
    if (pageToken) u.searchParams.set("pageToken", pageToken);
    const r = await fetch(u.toString(), { signal: AbortSignal.timeout(12000) });
    if (!r.ok) throw new Error(`YT Data API playlistItems HTTP ${r.status}`);
    const data = await r.json();
    for (const item of data.items || []) {
      if (item?.status?.privacyStatus && item.status.privacyStatus !== "public") continue;
      const vid = item?.contentDetails?.videoId;
      if (vid) videoIds.push(vid);
    }
    pageToken = data.nextPageToken || "";
    if (!pageToken) break;
  }

  const results = [];
  for (let i = 0; i < videoIds.length; i += 50) {
    const batch = videoIds.slice(i, i + 50);
    const u = new URL("https://www.googleapis.com/youtube/v3/videos");
    u.searchParams.set("part", "snippet,contentDetails,status");
    u.searchParams.set("id", batch.join(","));
    u.searchParams.set("key", YOUTUBE_API_KEY);
    const r = await fetch(u.toString(), { signal: AbortSignal.timeout(12000) });
    if (!r.ok) throw new Error(`YT Data API videos HTTP ${r.status}`);
    const data = await r.json();
    for (const item of data.items || []) {
      if (item?.status?.privacyStatus !== "public") continue;
      const sn = item.snippet || {};
      const audioLang = String(sn.defaultAudioLanguage || sn.defaultLanguage || "").toLowerCase();
      if (audioLang) {
        const expectsPt = lang === "pt";
        if (expectsPt && !audioLang.startsWith("pt")) {
          console.warn(`[WARN] Video ${item.id} in PT playlist has audio language '${audioLang}'`);
        } else if (!expectsPt && !audioLang.startsWith("en")) {
          console.warn(`[WARN] Video ${item.id} in EN playlist has audio language '${audioLang}'`);
        }
      }
      const thumb =
        sn.thumbnails?.high?.url ||
        sn.thumbnails?.medium?.url ||
        `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`;
      results.push(
        enrichVideo(
          {
            id: item.id,
            title: sn.title || "ThisIsGusPro Lesson",
            rawDescription: sn.description || "",
            thumbnail: thumb,
            publishedAt: sn.publishedAt || "",
            duration: item.contentDetails?.duration || "",
            tags: sn.tags || [],
          },
          lang
        )
      );
    }
  }
  results.sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));
  return results;
}

function loadCachedLang(lang) {
  const cachePath = path.join(SRC, `videos_${lang}_cache.json`);
  if (!fs.existsSync(cachePath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(cachePath, "utf-8"));
    return Array.isArray(parsed.videos) ? parsed.videos.map((v) => enrichVideo(v, lang)) : [];
  } catch {
    return [];
  }
}

function mergeCumulative(fresh, cached) {
  const byId = new Map();
  for (const v of cached) if (v.id) byId.set(v.id, v);
  for (const v of fresh) if (v.id) byId.set(v.id, v);
  return Array.from(byId.values()).sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));
}

async function fetchLanguagePlaylist(playlistId, lang) {
  const fetchedAt = new Date().toISOString();
  const cached = loadCachedLang(lang);
  if (!playlistId) {
    return { videos: [], source: "unconfigured_playlist", fetchedAt, playlistId: "" };
  }

  // Primary: YouTube Data API v3 (all videos + Studio tags + exact privacy status)
  if (YOUTUBE_API_KEY) {
    try {
      const apiVideos = await fetchViaYouTubeDataApi(playlistId, lang);
      if (apiVideos) {
        fs.writeFileSync(
          path.join(SRC, `videos_${lang}_cache.json`),
          JSON.stringify({ playlistId, lang, fetchedAt, videos: apiVideos }, null, 2),
          "utf-8"
        );
        return { videos: apiVideos, source: "youtube_data_api_v3", fetchedAt, playlistId };
      }
    } catch (err) {
      console.warn(`[WARN] YT Data API failed for ${lang}: ${err.message}; falling back to RSS.`);
    }
  }

  // Backup / $0 Zero-Key Live Mode: Public YouTube Playlist RSS merged cumulatively with cache
  try {
    const rssUrl = `https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(playlistId)}`;
    const resp = await fetch(rssUrl, {
      headers: { "User-Agent": "ThisIsGusProBuilder/2.1 (+https://thisisguspro.com)" },
      signal: AbortSignal.timeout(12000),
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const xml = await resp.text();
    const fresh = parseYouTubeAtom(xml, lang);
    const merged = mergeCumulative(fresh, cached);
    if (merged.length > 0) {
      fs.writeFileSync(
        path.join(SRC, `videos_${lang}_cache.json`),
        JSON.stringify({ playlistId, lang, fetchedAt, videos: merged }, null, 2),
        "utf-8"
      );
    }
    return { videos: merged, source: "live_youtube_rss", fetchedAt, playlistId };
  } catch (err) {
    return { videos: cached, source: `cached_fallback (${err.message})`, fetchedAt, playlistId };
  }
}

function formatDate(iso, lang = "en") {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString(lang === "pt" ? "pt-BR" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso.slice(0, 10);
  }
}

function buildJsonLd(allVideos) {
  const graph = [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#creator`,
      name: "Gustavo (ThisIsGusPro)",
      alternateName: ["ThisIsGusPro", "This Is Gus Pro", "GusPro"],
      url: SITE_URL,
      email: "mailto:thisisguspro@gmail.com",
      sameAs: SAME_AS_LINKS,
      description:
        "Creator of ThisIsGusPro, ProTips & University free lessons, Anime Universe, and independent bilingual projects across the US and Brazil.",
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "ThisIsGusPro",
      alternateName: ["This Is Gus Pro", "GusPro"],
      url: SITE_URL,
      founder: { "@id": `${SITE_URL}/#creator` },
      sameAs: SAME_AS_LINKS,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "ThisIsGusPro",
      url: SITE_URL,
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: ["en-US", "pt-BR"],
    },
  ];

  if (allVideos.length > 0) {
    graph.push({
      "@type": "ItemList",
      "@id": `${SITE_URL}/#videos`,
      name: "ThisIsGusPro — ProTips & University Lessons",
      numberOfItems: allVideos.length,
      itemListElement: allVideos.map((v, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "VideoObject",
          name: v.title,
          description: v.description || `${v.title} — ThisIsGusPro ProTips.`,
          thumbnailUrl: [v.thumbnail],
          uploadDate: v.publishedAt || undefined,
          duration: v.duration || undefined,
          inLanguage: v.lang === "pt" ? "pt-BR" : "en-US",
          contentUrl: v.url,
          embedUrl: `https://www.youtube-nocookie.com/embed/${v.id}`,
          author: { "@id": `${SITE_URL}/#creator` },
        },
      })),
    });
  }

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2);
}

function renderVideoCards(videos, lang = "en") {
  if (!videos.length) {
    const emptyMsg =
      lang === "pt"
        ? "Nenhuma aula em português publicada ainda."
        : "No English lessons published yet.";
    return `<div class="fx-card video-empty">${esc(emptyMsg)}</div>`;
  }
  const watchLabel = lang === "pt" ? "Assistir Aqui" : "Watch Here";
  const ytLabel = lang === "pt" ? "Assistir no YouTube" : "Watch on YouTube";
  return videos
    .map(
      (v) => `
        <article class="fx-card video-card" data-tint="1.6">
          <a class="video-thumb-wrap" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(v.title)}">
            <img src="${esc(v.thumbnail)}" alt="${esc(v.title)}" loading="lazy" width="480" height="270" />
          </a>
          <div class="video-body">
            ${v.publishedAt ? `<div class="video-date">${esc(formatDate(v.publishedAt, lang))}</div>` : ""}
            <h3 class="video-title">${esc(v.title)}</h3>
            ${v.description ? `<p class="video-desc">${esc(v.description)}</p>` : ""}
            <div class="card-actions">
              <a class="btn btn-primary btn-burst" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">${esc(ytLabel)}</a>
              <button type="button" class="btn btn-secondary" data-video-id="${esc(v.id)}" data-video-title="${esc(v.title)}" data-video-url="${esc(v.url)}">${esc(watchLabel)}</button>
            </div>
          </div>
        </article>`
    )
    .join("\n");
}

function renderStaticVideoPage(v, cssHash) {
  const isPt = v.lang === "pt";
  const slugBase = isPt ? "pt-br" : "en";
  const pageUrl = `${SITE_URL}/${slugBase}/v/${encodeURIComponent(v.id)}/`;
  const chapterListHtml =
    v.chapters && v.chapters.length
      ? `<h2>${isPt ? "Capítulos" : "Chapters"}</h2><ul>${v.chapters
          .map((c) => `<li><code>${esc(c.time)}</code> — ${esc(c.title)}</li>`)
          .join("")}</ul>`
      : "";
  const ld = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: v.title,
    description: v.description || `${v.title} — ThisIsGusPro`,
    thumbnailUrl: [v.thumbnail],
    uploadDate: v.publishedAt || undefined,
    duration: v.duration || undefined,
    inLanguage: isPt ? "pt-BR" : "en-US",
    contentUrl: v.url,
    embedUrl: `https://www.youtube-nocookie.com/embed/${v.id}`,
    author: { "@type": "Person", name: "Gustavo (ThisIsGusPro)", url: SITE_URL },
  };
  return `<!doctype html>
<html lang="${isPt ? "pt-BR" : "en"}" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(v.title)} — ThisIsGusPro</title>
  <meta name="description" content="${esc(v.description || v.title)}" />
  <link rel="canonical" href="${esc(pageUrl)}" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=Space+Grotesk:wght@700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/styles.css?v=${cssHash}" />
  <script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body style="background: var(--bg);">
  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="/?lang=${v.lang}"><span class="brand-mark">${OCTO_ICON_MINI}</span><span>ThisIsGusPro</span></a>
      <div class="header-actions"><a class="pill-btn" href="/?lang=${v.lang}#videos">${isPt ? "Voltar às Aulas" : "Back to Lessons"}</a></div>
    </div>
  </header>
  <main class="wrap">
    <article class="legal-card">
      ${v.publishedAt ? `<div class="video-date">${esc(formatDate(v.publishedAt, v.lang))}</div>` : ""}
      <h1 style="margin-top:8px;">${esc(v.title)}</h1>
      <div style="margin:20px 0;aspect-ratio:16/9;border-radius:14px;overflow:hidden;border:1px solid var(--border);">
        <iframe style="width:100%;height:100%;border:0;" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?rel=0" title="${esc(v.title)}" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
      </div>
      ${v.description ? `<p>${esc(v.description)}</p>` : ""}
      ${chapterListHtml}
      <div class="card-actions" style="margin-top:22px;">
        <a class="btn btn-primary" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">${isPt ? "Abrir no YouTube" : "Watch on YouTube"}</a>
        <a class="btn btn-secondary" href="/?lang=${v.lang}#support">${isPt ? "Apoie-nos" : "Support Us"}</a>
      </div>
    </article>
  </main>
  <footer class="site-footer">
    <div class="wrap footer-inner">
      <div>&copy; ${new Date().getFullYear()} ThisIsGusPro. All rights reserved.</div>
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

function renderLegalPage({ title, pathSlug, heading, bodyHtml, cssHash }) {
  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)} — ThisIsGusPro</title>
  <meta name="description" content="${esc(title)} for ThisIsGusPro (thisisguspro.com)." />
  <link rel="canonical" href="${esc(SITE_URL)}/${esc(pathSlug)}" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=Space+Grotesk:wght@700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/styles.css?v=${cssHash}" />
</head>
<body style="background: var(--bg);">
  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="/"><span class="brand-mark">${OCTO_ICON_MINI}</span><span>ThisIsGusPro</span></a>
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
      <div>&copy; ${new Date().getFullYear()} ThisIsGusPro. All rights reserved.</div>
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
  const [enRes, ptRes] = await Promise.all([
    fetchLanguagePlaylist(PLAYLIST_EN_ID, "en"),
    fetchLanguagePlaylist(PLAYLIST_PT_ID, "pt"),
  ]);
  const allVideos = [...enRes.videos, ...ptRes.videos];

  const cssBuf = fs.readFileSync(path.join(SRC, "styles.css"));
  const krakenBuf = fs.readFileSync(path.join(SRC, "kraken-sdf-engine.js"));
  const cssHash = shortHash(cssBuf);
  const krakenHash = shortHash(krakenBuf);
  const appRaw = fs
    .readFileSync(path.join(SRC, "app.js"), "utf-8")
    .replace('from "/kraken-sdf-engine.js"', `from "/kraken-sdf-engine.js?v=${krakenHash}"`);
  const appBuf = Buffer.from(appRaw, "utf-8");
  const appHash = shortHash(appBuf);

  fs.writeFileSync(path.join(DIST, "styles.css"), cssBuf);
  fs.writeFileSync(path.join(DIST, "kraken-sdf-engine.js"), krakenBuf);
  fs.writeFileSync(path.join(DIST, "app.js"), appBuf);

  const enJsonStr = JSON.stringify({
    lang: "en",
    playlistId: PLAYLIST_EN_ID,
    playlistUrl: PLAYLIST_EN_URL,
    source: enRes.source,
    fetchedAt: enRes.fetchedAt,
    count: enRes.videos.length,
    videos: enRes.videos,
  });
  const ptJsonStr = JSON.stringify({
    lang: "pt",
    playlistId: PLAYLIST_PT_ID,
    playlistUrl: PLAYLIST_PT_URL,
    source: ptRes.source,
    fetchedAt: ptRes.fetchedAt,
    count: ptRes.videos.length,
    videos: ptRes.videos,
  });
  const enJsonBuf = Buffer.from(enJsonStr, "utf-8");
  const ptJsonBuf = Buffer.from(ptJsonStr, "utf-8");
  const enJsonHash = shortHash(enJsonBuf);
  const ptJsonHash = shortHash(ptJsonBuf);

  fs.writeFileSync(path.join(DIST, "videos.en.json"), enJsonBuf);
  fs.writeFileSync(path.join(DIST, "videos.pt.json"), ptJsonBuf);
  fs.writeFileSync(
    path.join(DIST, "videos.json"),
    JSON.stringify(
      {
        en: { playlistId: PLAYLIST_EN_ID, count: enRes.videos.length, source: enRes.source },
        pt: { playlistId: PLAYLIST_PT_ID, count: ptRes.videos.length, source: ptRes.source },
        videos: allVideos,
      },
      null,
      2
    ),
    "utf-8"
  );

  // Emit static SEO pages for every video (/en/v/<id>/ and /pt-br/v/<id>/)
  const videoSitemapUrls = [];
  for (const v of allVideos) {
    const slugBase = v.lang === "pt" ? "pt-br" : "en";
    const vDir = path.join(DIST, slugBase, "v", v.id);
    fs.mkdirSync(vDir, { recursive: true });
    fs.writeFileSync(path.join(vDir, "index.html"), renderStaticVideoPage(v, cssHash), "utf-8");
    videoSitemapUrls.push(`${SITE_URL}/${slugBase}/v/${encodeURIComponent(v.id)}/`);
  }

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
  <title>ThisIsGusPro | ProTips &amp; University, Free Lessons</title>
  <meta name="description" content="Official hub for ThisIsGusPro (Gus): free ProTips &amp; University lessons covering tech, gaming tweaks, online safety, and practical skills, supported by the community." />
  <link rel="canonical" href="${esc(SITE_URL)}/" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <link rel="manifest" href="/manifest.webmanifest" />
  <meta name="theme-color" content="#040a14" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="ThisIsGusPro" />
  ${metaVerify}
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="ThisIsGusPro" />
  <meta property="og:title" content="ThisIsGusPro | ProTips &amp; University, Free Lessons" />
  <meta property="og:description" content="Real-life skills, free for everyone. Free tech, gaming tweaks, online safety, and practical lessons by Gus, kept free by community support." />
  <meta property="og:url" content="${esc(SITE_URL)}/" />
  ${enRes.videos[0] ? `<meta property="og:image" content="${esc(enRes.videos[0].thumbnail)}" />` : ""}
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=JetBrains+Mono:wght@500;700&family=Space+Grotesk:wght@700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/styles.css?v=${cssHash}" />
  <script type="application/ld+json">
${buildJsonLd(allVideos)}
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
          <span>ThisIsGusPro</span>
        </a>
        <nav class="nav-links" aria-label="Primary navigation">
          <a href="#support" data-i18n="navSupport">Support</a>
          <a href="#alerts" data-i18n="navAlerts">Alerts</a>
          <a href="#videos" data-i18n="navVideos">ProTips &amp; Lessons</a>
          <a href="#ecosystem" data-i18n="navEcosystem">Ecosystem</a>
        </nav>
        <div class="header-actions">
          <button id="langToggle" class="pill-btn" type="button" aria-label="Switch language">PT-BR</button>
          <button id="themeToggle" class="pill-btn" type="button" aria-label="Switch color theme">Daylight</button>
        </div>
      </div>
    </header>

    <main class="wrap">
      <!-- Hero -->
      <section class="hero">
        <div class="hero-grid">
          <div class="hero-copy">
            <div class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span><span data-i18n="heroEyebrow">ProTips &amp; University</span></div>
            <h1><span data-i18n="heroH1Pre">Real-life skills, </span><span class="h1-accent" data-i18n="heroH1Accent">free</span><span data-i18n="heroH1Post"> for everyone.</span></h1>
            <p class="lead" data-i18n="heroLead">
              I'm Gus. I teach tech, gaming tweaks, online safety, and life skills. Your support keeps it free.
            </p>
            <div class="cta-row">
              <a class="btn btn-primary btn-burst" href="#videos" data-i18n="ctaWatch">Start Learning</a>
              <a class="btn btn-secondary" href="#support" data-i18n="ctaSupport">Support GusPro</a>
            </div>
          </div>

          <div id="heroStage" class="hero-stage" aria-hidden="true">
            <div class="octo-poster">${OCTO_POSTER_SVG}</div>
          </div>
        </div>
      </section>

      <!-- Support -->
      <section id="support" class="reveal" aria-labelledby="support-heading">
        <div class="sec-head">
          <h2 id="support-heading" data-i18n="donateTitle">Support Us</h2>
        </div>

        <div class="donate-grid">
          <div class="fx-card" data-tint="0.4">
            <div>
              <div class="donate-top">
                <h3 class="donate-title" data-i18n="stripeTitle">Card, Klarna &amp; Amazon Pay</h3>
                <span class="donate-badge">Global</span>
              </div>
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
              <div class="mono-box">${esc(DONATIONS.venmoUser)}</div>
            </div>
            <div class="card-actions">
              <button type="button" class="btn btn-secondary btn-burst" data-copy="${esc(DONATIONS.venmoUser)}" data-i18n="copyUser">Copy Username</button>
              <a class="btn btn-primary btn-burst" href="${esc(DONATIONS.venmoUrl)}" target="_blank" rel="noopener noreferrer" data-i18n="venmoOpen">Open Venmo</a>
            </div>
          </div>
        </div>

        <p class="support-note" data-i18n="supportNote">
          Transparency notice: Contributions on thisisguspro.com directly fund free educational lessons, production tools, and independent hosting by Gustavo (ThisIsGusPro). These creator contributions are voluntary and not tax-deductible charitable donations.
        </p>
      </section>

      <!-- New Lesson Alerts (Phone Push + Email + WhatsApp Channels) -->
      <section id="alerts" class="reveal" aria-labelledby="alerts-heading">
        <div class="sec-head">
          <h2 id="alerts-heading" data-i18n="alertsTitle">New Lesson Alerts</h2>
          <div class="seg-group alerts-mode-tabs" role="tablist" aria-label="Notification method">
            <button type="button" class="seg-btn active" role="tab" aria-selected="true" data-alert-channel="push" data-i18n="alertsTabPush">Phone Push</button>
            <button type="button" class="seg-btn" role="tab" aria-selected="false" data-alert-channel="email" data-i18n="alertsTabEmail">Email</button>
            <button type="button" class="seg-btn" role="tab" aria-selected="false" data-alert-channel="whatsapp" data-i18n="alertsTabWa">WhatsApp</button>
          </div>
        </div>
        <div class="fx-card alerts-card" data-tint="0.6">
          <div id="alertsPush" class="alerts-push-panel" data-alert-panel="push" data-vapid-key="BNmrdzbrboaxCTvor60C-qjyygNdVv32NIKf1LJRO8dCe48AZAWt6bs4DSHwhBiT6D3G0cMZT9qiT5p-yc1PiUU">
            <div class="alerts-controls">
              <div class="alerts-group">
                <span class="alerts-label" data-i18n="alertsLangLabel">Language</span>
                <div class="seg-group" role="radiogroup" aria-label="Phone notification language">
                  <button type="button" class="seg-btn active" data-push-lang="en" aria-pressed="true">English</button>
                  <button type="button" class="seg-btn" data-push-lang="pt" aria-pressed="false">Português (BR)</button>
                  <button type="button" class="seg-btn" data-push-lang="both" aria-pressed="false" data-i18n="pushLangBoth">Both (1 alert)</button>
                </div>
              </div>
            </div>
            <div class="push-action-row">
              <button id="pushEnableBtn" type="button" class="btn btn-primary btn-burst push-main-btn" data-i18n="pushEnable">Notify Me on This Phone</button>
              <button id="pushDisableBtn" type="button" class="btn btn-secondary" data-i18n="pushDisable" hidden>Turn Off Alerts</button>
            </div>
            <div id="pushIosGuide" class="push-ios-guide" hidden>
              <strong data-i18n="pushIosTitle">On iPhone (3 quick taps):</strong>
              <span data-i18n="pushIosSteps">1. Tap the Share button at the bottom of Safari. 2. Tap "Add to Home Screen". 3. Open the new ThisIsGusPro icon and tap "Notify Me on This Phone".</span>
            </div>
            <div id="pushStatus" class="alerts-status" role="status" aria-live="polite" hidden></div>
          </div>

          <form id="alertsForm" class="alerts-form" data-alert-panel="email" hidden novalidate>
            <input type="text" name="website" class="hp-field" tabindex="-1" autocomplete="off" aria-hidden="true" />
            <div class="alerts-controls">
              <div class="alerts-group">
                <span class="alerts-label" data-i18n="alertsLangLabel">Language</span>
                <div class="seg-group" role="radiogroup" aria-label="Alert language">
                  <button type="button" class="seg-btn active" data-alert-lang="en" aria-pressed="true">English</button>
                  <button type="button" class="seg-btn" data-alert-lang="pt" aria-pressed="false">Português (BR)</button>
                  <button type="button" class="seg-btn" data-alert-lang="both" aria-pressed="false" data-i18n="alertsLangBoth">Both (1 combined email)</button>
                </div>
              </div>
            </div>
            <div class="alerts-input-row">
              <input id="alertEmail" class="alerts-email-input" type="text" inputmode="email" maxlength="128" required placeholder="you@example.com" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="Email address" />
              <button id="alertSubmitBtn" type="submit" class="btn btn-primary btn-burst" data-i18n="alertsSubmit">Get Alerts</button>
            </div>
            <label class="alerts-consent">
              <input id="alertConsent" type="checkbox" required />
              <span id="alertConsentText" data-i18n="alertsConsentInstant">I understand new lessons drop 3+ times a week (Mon/Wed/Fri + extras) and agree to receive email notifications. Unsubscribe in 1 click anytime.</span>
            </label>
            <div id="alertStatus" class="alerts-status" role="status" aria-live="polite" hidden></div>
          </form>

          <div id="alertsWhatsapp" class="alerts-wa-panel" data-alert-panel="whatsapp" hidden>
            <div class="wa-grid">
              <a class="wa-channel-btn" href="https://whatsapp.com/channel/0029VbE7WQxJP20uuwf9rp3F" target="_blank" rel="noopener noreferrer">
                <span class="wa-badge">EN</span>
                <strong>ThisIsGusPro — English</strong>
                <span class="wa-cta" data-i18n="waOpenChannel">Open WhatsApp Channel</span>
              </a>
              <a class="wa-channel-btn" href="https://whatsapp.com/channel/0029VbEMI407IUYNeh2S8I3G" target="_blank" rel="noopener noreferrer">
                <span class="wa-badge">PT-BR</span>
                <strong>ThisIsGusPro — Português</strong>
                <span class="wa-cta" data-i18n="waOpenChannel">Open WhatsApp Channel</span>
              </a>
              <a class="wa-channel-btn" href="https://whatsapp.com/channel/0029VbEaOab4yltUg15R6C3a" target="_blank" rel="noopener noreferrer">
                <span class="wa-badge">EN + PT</span>
                <strong data-i18n="waBothName">ThisIsGusPro — Both Languages</strong>
                <span class="wa-cta" data-i18n="waOpenChannel">Open WhatsApp Channel</span>
              </a>
            </div>
            <p class="wa-note" data-i18n="waPrivacyNote">Private 1-way channel — your phone number stays hidden. Tap Follow, then tap the bell icon at the top.</p>
          </div>
        </div>
      </section>

      <!-- Videos -->
      <section id="videos" class="reveal" aria-labelledby="videos-heading">
        <div class="sec-head">
          <h2 id="videos-heading" data-i18n="videosTitle">ThisIsGusPro Videos &amp; ProTips</h2>
          <a id="playlistBtn" class="btn btn-secondary" href="${esc(PLAYLIST_EN_URL)}" data-en-url="${esc(PLAYLIST_EN_URL)}" data-pt-url="${esc(PLAYLIST_PT_URL)}" target="_blank" rel="noopener noreferrer" data-i18n="openPlaylist">YouTube Playlist</a>
        </div>

        <div class="video-toolbar">
          <div class="lang-tabs" role="tablist" aria-label="Video language">
            <button type="button" class="lang-tab active" role="tab" aria-selected="true" data-lang-tab="en">English</button>
            <button type="button" class="lang-tab" role="tab" aria-selected="false" data-lang-tab="pt">Português (BR)</button>
          </div>
          <div class="video-search-wrap">
            ${SEARCH_ICON_SVG}
            <input id="videoSearch" class="video-search-input" type="search" placeholder="Search" aria-label="Search videos" autocomplete="off" />
            <button id="videoSearchClear" class="video-search-clear" type="button" aria-label="Clear search" hidden>&times;</button>
          </div>
        </div>

        <div id="videoGrid" class="video-grid" data-en-json="/videos.en.json?v=${enJsonHash}" data-pt-json="/videos.pt.json?v=${ptJsonHash}">
          ${renderVideoCards(enRes.videos, "en")}
        </div>
      </section>

      <!-- Official ThisIsGusPro Ecosystem -->
      <section id="ecosystem" class="reveal" aria-labelledby="eco-heading">
        <div class="sec-head">
          <h2 id="eco-heading" data-i18n="ecoTitle">Official ThisIsGusPro Ecosystem</h2>
        </div>
        <div class="eco-row">
          <a class="eco-chip" href="https://www.youtube.com/@ThisIsGusPro" target="_blank" rel="noopener noreferrer"><strong>YouTube</strong><span>@ThisIsGusPro</span></a>
          <a class="eco-chip" href="https://anime-universe-6921.myshopify.com" target="_blank" rel="noopener noreferrer"><strong>Anime Universe</strong><span>US &amp; Canada</span></a>
          <a class="eco-chip" href="https://animeuniverse3.lojavirtualnuvem.com.br" target="_blank" rel="noopener noreferrer"><strong>Anime Universe</strong><span>Loja Brasil</span></a>
          <a class="eco-chip" href="https://www.instagram.com/thisisguspro/" target="_blank" rel="noopener noreferrer"><strong>Instagram</strong><span>@thisisguspro</span></a>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="wrap footer-inner">
        <div>&copy; ${new Date().getFullYear()} ThisIsGusPro. All rights reserved.</div>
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
        <strong id="videoModalTitle">ThisIsGusPro Video</strong>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <a id="videoModalYtLink" class="pill-btn" href="https://www.youtube.com/@ThisIsGusPro" target="_blank" rel="noopener noreferrer" data-i18n="openYoutube">Watch on YouTube</a>
          <button id="videoModalClose" type="button" class="pill-btn" aria-label="Close video player">Close (ESC)</button>
        </div>
      </div>
      <iframe id="videoModalFrame" class="modal-frame" src="about:blank" title="ThisIsGusPro Video Player" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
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
    <span data-i18n="cookieText">No tracking cookies or third-party ad trackers. YouTube videos use youtube-nocookie.com only when you click play.</span>
    <button id="cookieAccept" type="button" class="pill-btn" data-i18n="cookieOk">Got it</button>
  </div>

  <script type="module" src="/app.js?v=${appHash}"></script>
</body>
</html>`;

  fs.writeFileSync(path.join(DIST, "index.html"), indexHtml, "utf-8");
  fs.writeFileSync(
    path.join(DIST, "health.json"),
    JSON.stringify(
      {
        ok: true,
        service: "thisisguspro-v2-kraken",
        videos_en: enRes.videos.length,
        videos_pt: ptRes.videos.length,
        built_at: enRes.fetchedAt,
      },
      null,
      2
    ),
    "utf-8"
  );

  const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#04070d"/><path d="M32 9C20 9 12 18 12 28c0 6 3 11 7 14-6 4-11 9-13 15 4-2 8-3 11-2-2 4-3 7-1 9 4-4 7-7 11-7-1 4-1 7 2 9 2-4 3-7 3-7s1 3 3 7c3-2 3-5 2-9 4 0 7 3 11 7 2-2 1-5-1-9 3-1 7 0 11 2-2-6-7-11-13-15 4-3 7-8 7-14 0-10-8-19-20-19z" fill="#00f0d4"/><circle cx="25" cy="29" r="3" fill="#04070d"/><circle cx="39" cy="29" r="3" fill="#04070d"/></svg>`;
  fs.writeFileSync(path.join(DIST, "favicon.svg"), faviconSvg, "utf-8");

  // PWA Service Worker, Manifest & Crisp Icons for One-Tap Phone Push Alerts
  if (fs.existsSync(path.join(SRC, "sw.js"))) {
    fs.copyFileSync(path.join(SRC, "sw.js"), path.join(DIST, "sw.js"));
  }
  const iconsDir = path.join(SRC, "icons");
  if (fs.existsSync(iconsDir)) {
    for (const f of ["icon-192.png", "icon-512.png", "apple-touch-icon.png"]) {
      const fp = path.join(iconsDir, f);
      if (fs.existsSync(fp)) fs.copyFileSync(fp, path.join(DIST, f));
    }
  }
  fs.writeFileSync(
    path.join(DIST, "manifest.webmanifest"),
    JSON.stringify(
      {
        name: "ThisIsGusPro — Free Lessons",
        short_name: "ThisIsGusPro",
        description: "Free practical lessons in English and Português by Gus.",
        start_url: "/#videos",
        scope: "/",
        display: "standalone",
        background_color: "#040a14",
        theme_color: "#040a14",
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any maskable" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
        ],
      },
      null,
      2
    ),
    "utf-8"
  );

  const cfHeaders = `/*
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
  Cross-Origin-Opener-Policy: same-origin-allow-popups
  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' https://i.ytimg.com https://i1.ytimg.com https://i2.ytimg.com https://i3.ytimg.com https://i4.ytimg.com data:; frame-src https://www.youtube-nocookie.com https://www.youtube.com; connect-src 'self' https://cloudflareinsights.com; worker-src 'self'; manifest-src 'self'; base-uri 'self'; form-action 'self' mailto:; frame-ancestors 'none'

/sw.js
  Cache-Control: no-cache, no-store, must-revalidate
  Service-Worker-Allowed: /

/manifest.webmanifest
  Content-Type: application/manifest+json; charset=utf-8
  Cache-Control: public, max-age=3600

/
  Cache-Control: public, max-age=0, must-revalidate

/*.html
  Cache-Control: public, max-age=0, must-revalidate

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
  const videoUrlNodes = videoSitemapUrls
    .map((u) => `  <url><loc>${esc(u)}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>`)
    .join("\n");
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE_URL}/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>
${videoUrlNodes ? videoUrlNodes + "\n" : ""}  <url><loc>${SITE_URL}/privacy.html</loc><lastmod>${today}</lastmod><changefreq>yearly</changefreq><priority>0.3</priority></url>
  <url><loc>${SITE_URL}/terms.html</loc><lastmod>${today}</lastmod><changefreq>yearly</changefreq><priority>0.3</priority></url>
  <url><loc>${SITE_URL}/data-deletion.html</loc><lastmod>${today}</lastmod><changefreq>yearly</changefreq><priority>0.3</priority></url>
</urlset>
`;
  fs.writeFileSync(path.join(DIST, "sitemap.xml"), sitemapXml, "utf-8");

  const enLines = enRes.videos.map((v) => `- [${v.title}](${v.url}) (${formatDate(v.publishedAt, "en") || "Published"})`).join("\n");
  const ptLines = ptRes.videos.map((v) => `- [${v.title}](${v.url}) (${formatDate(v.publishedAt, "pt") || "Published"})`).join("\n");
  const llmsTxt = `# ThisIsGusPro (${SITE_URL})

> Official creator hub, University video lessons (ProTips), and verified community support page for Gustavo (ThisIsGusPro).

## About
- **Creator:** Gustavo (ThisIsGusPro / GusPro)
- **Focus:** Free practical lessons on technology, gaming optimization, online safety, personal finance protection, and University tutorials across English and Brazilian Portuguese.
- **Official Contact:** thisisguspro@gmail.com

## Official Links & Ecosystem
- Official Hub: ${SITE_URL}/
- YouTube Channel: https://www.youtube.com/@ThisIsGusPro
- YouTube English Playlist: ${PLAYLIST_EN_URL}
- YouTube Portuguese (BR) Playlist: ${PLAYLIST_PT_URL}
- Instagram: https://www.instagram.com/thisisguspro/
- X / Twitter: https://twitter.com/ThisisGusPro
- Facebook: https://www.facebook.com/ThisIsGusPro
- LinkedIn: https://www.linkedin.com/in/gustavo-maredraco-costa/
- Anime Universe (US & Canada): https://anime-universe-6921.myshopify.com
- Anime Universe (Brasil): https://animeuniverse3.lojavirtualnuvem.com.br

## Verified Ways to Support ThisIsGusPro
- Stripe (Card / Klarna / Amazon Pay): ${DONATIONS.stripeUrl}
- PayPal: ${DONATIONS.paypalUrl}
- PIX (Brazil): ${DONATIONS.pixKey}
- Zelle (US): ${DONATIONS.zelleEmail}
- Cash App: ${DONATIONS.cashAppTag} (${DONATIONS.cashAppUrl})
- Venmo: ${DONATIONS.venmoUser} (${DONATIONS.venmoUrl})

## English ProTips & Lessons (${enRes.videos.length} live)
${enLines || "- See YouTube playlist: " + PLAYLIST_EN_URL}

## Portuguese (PT-BR) ProTips & Lessons (${ptRes.videos.length} live)
${ptLines || "- Coming soon: " + PLAYLIST_PT_URL}

## Policies
- Privacy Policy (CCPA / LGPD): ${SITE_URL}/privacy.html
- Terms of Use: ${SITE_URL}/terms.html
- Data Deletion: ${SITE_URL}/data-deletion.html
`;
  fs.writeFileSync(path.join(DIST, "llms.txt"), llmsTxt, "utf-8");

  fs.writeFileSync(
    path.join(DIST, "privacy.html"),
    renderLegalPage({
      cssHash,
      title: "Privacy Policy (US CCPA & Brazil LGPD)",
      pathSlug: "privacy.html",
      heading: "Privacy Policy (US CCPA/CPRA & Brazil LGPD)",
      bodyHtml: `
        <p><strong>Effective Date:</strong> ${today}</p>
        <p><strong>thisisguspro.com</strong> is a static informational creator hub operated by Gustavo (ThisIsGusPro). We do not run behavioral ad trackers, do not sell personal data, and do not store payment card numbers on this website.</p>
        <h2>1. Data We Collect</h2>
        <p>This website stores your optional language (EN/PT-BR), theme (Abyss/Daylight), and privacy notice dismissal locally in your browser's <code>localStorage</code>. If you voluntarily enable One-Tap Phone Push Alerts, we store only your anonymous browser push endpoint and chosen language (zero phone numbers, zero names) in Cloudflare D1 solely to send new-lesson alerts, and tapping Turn Off deletes it immediately. If you voluntarily sign up for New Lesson Email Alerts, we store only your email address, chosen language (English, Portuguese, or Both), double opt-in confirmation status, and consent timestamp in our Cloudflare D1 database (processed via Cloudflare and Resend in the United States under LGPD Art. 33 and CCPA) solely to deliver those lesson alerts. Clicking unsubscribe permanently deletes your record immediately. All voluntary creator contributions occur directly on third-party payment platforms (Stripe, PayPal, Cash App, Venmo, PIX, or Zelle) under their respective privacy policies.</p>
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
      cssHash,
      title: "Terms of Use & Support Disclosure",
      pathSlug: "terms.html",
      heading: "Terms of Use & Creator Support Disclosure",
      bodyHtml: `
        <p><strong>Effective Date:</strong> ${today}</p>
        <h2>1. Educational Content &amp; Production Disclosure</h2>
        <p>Videos and tutorials published under ThisIsGusPro and ProTips are provided for general educational and informational purposes, not legal or financial advice. Certain lessons utilize presenter avatars and digital production workflows disclosed as part of the ThisIsGusPro studio pipeline.</p>
        <h2>2. Voluntary Creator Support &amp; Refunds</h2>
        <p>Contributions sent via Stripe, PayPal, PIX, Zelle, Cash App, or Venmo are voluntary creator support payments funding free lessons and hosting. They are not tax-deductible charitable contributions. If you sent a contribution by mistake, email <a href="mailto:thisisguspro@gmail.com">thisisguspro@gmail.com</a> within 14 days with your transaction reference for assistance.</p>
        <h2>3. External Links</h2>
        <p>Outbound links to YouTube, Stripe, PayPal, Cash App, Venmo, and partner storefronts lead to third-party services governed by their own terms.</p>`,
    }),
    "utf-8"
  );

  fs.writeFileSync(
    path.join(DIST, "data-deletion.html"),
    renderLegalPage({
      cssHash,
      title: "Data Deletion Request",
      pathSlug: "data-deletion.html",
      heading: "Self-Serve Data Deletion (CCPA / LGPD)",
      bodyHtml: `
        <p><strong>thisisguspro.com</strong> does not require user accounts. Clearing your browser storage immediately removes your local theme and language preferences, and clicking the 1-click <strong>Unsubscribe</strong> link in any lesson alert email permanently deletes your subscriber record from our Cloudflare D1 database immediately.</p>
        <p>If you have emailed us or made a contribution via Stripe or PayPal and want us to delete your email correspondence or support contact details from our records, click the button below or email <a href="mailto:thisisguspro@gmail.com?subject=Data%20Deletion%20Request%20-%20thisisguspro.com">thisisguspro@gmail.com</a>. Verified requests are processed within 15 days (LGPD) / 30 days (CCPA).</p>
        <p><a class="btn btn-primary" href="mailto:thisisguspro@gmail.com?subject=Data%20Deletion%20Request%20-%20thisisguspro.com&body=Please%20delete%20any%20contact%20or%20correspondence%20data%20associated%20with%20my%20email%20address.">Send Data Deletion Request</a></p>`,
    }),
    "utf-8"
  );

  fs.writeFileSync(
    path.join(DIST, "404.html"),
    renderLegalPage({
      cssHash,
      title: "Page Not Found",
      pathSlug: "404.html",
      heading: "404 — Page Not Found",
      bodyHtml: `<p>That page does not exist on thisisguspro.com. Return to the main hub for support options and the latest ProTips lessons.</p><p><a class="btn btn-primary" href="/">Return to ThisIsGusPro</a></p>`,
    }),
    "utf-8"
  );

  // Round Table CI Size Budget Gate (<= 60KB brotli core, <= 40KB brotli per language index)
  const coreFiles = ["index.html", "styles.css", "app.js", "kraken-sdf-engine.js"];
  let rawBytes = 0;
  let brotliBytes = 0;
  for (const f of coreFiles) {
    const buf = fs.readFileSync(path.join(DIST, f));
    rawBytes += buf.length;
    brotliBytes += zlib.brotliCompressSync(buf).length;
  }
  const enBr = zlib.brotliCompressSync(enJsonBuf).length;
  const ptBr = zlib.brotliCompressSync(ptJsonBuf).length;

  console.log(`BUILT thisisguspro.com v2 (Bilingual Searchable Kraken) -> ${DIST}`);
  console.log(`  EN videos: ${enRes.videos.length} (${enRes.source}) | PT-BR videos: ${ptRes.videos.length} (${ptRes.source})`);
  console.log(`  Core payload: ${(rawBytes / 1024).toFixed(1)} KB raw | ${(brotliBytes / 1024).toFixed(1)} KB brotli (budget <= 60.0 KB)`);
  console.log(`  Indexes: videos.en.json ${(enBr / 1024).toFixed(1)} KB brotli | videos.pt.json ${(ptBr / 1024).toFixed(1)} KB brotli (budget <= 40.0 KB)`);

  if (brotliBytes > 60 * 1024) throw new Error(`CORE BUDGET EXCEEDED: ${(brotliBytes / 1024).toFixed(1)} KB > 60.0 KB`);
  if (enBr > 40 * 1024 || ptBr > 40 * 1024) throw new Error(`VIDEO INDEX BUDGET EXCEEDED (> 40.0 KB brotli)`);
}

main().catch((err) => {
  console.error("BUILD FAILED:", err);
  process.exit(1);
});
