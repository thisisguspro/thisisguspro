import { initKrakenEngine } from "/kraken-sdf-engine.js";

(() => {
  const I18N = {
    en: {
      navSupport: "Support",
      navVideos: "ProTips & Lessons",
      navAlerts: "Alerts",
      navEcosystem: "Ecosystem",
      heroEyebrow: "ProTips & University",
      heroH1Pre: "Real-life skills, ",
      heroH1Accent: "free",
      heroH1Post: " for everyone.",
      heroLead:
        "I'm Gus. I teach tech, gaming tweaks, online safety, and life skills. Your support keeps it free.",
      ctaWatch: "Start Learning",
      ctaSupport: "Support GusPro",
      donateTitle: "Support Us",
      stripeTitle: "Card, Klarna & Amazon Pay",
      stripeBtn: "Open Stripe Checkout",
      paypalTitle: "PayPal",
      paypalBtn: "Donate via PayPal",
      pixTitle: "PIX (Brazil)",
      zelleTitle: "Zelle (US Bank)",
      cashAppTitle: "Cash App",
      cashAppOpen: "Open Cash App",
      venmoTitle: "Venmo",
      venmoOpen: "Open Venmo",
      copyKey: "Copy Key",
      copyEmail: "Copy Email",
      copyTag: "Copy Tag",
      copyUser: "Copy Username",
      supportNote:
        "Transparency notice: Contributions on thisisguspro.com directly fund free educational lessons, production tools, and independent hosting by Gustavo (ThisIsGusPro). These creator contributions are voluntary and not tax-deductible charitable donations.",
      videosTitle: "ThisIsGusPro Videos & ProTips",
      openPlaylist: "YouTube Playlist",
      watchHere: "Watch Here",
      openYoutube: "Watch on YouTube",
      searchPlaceholder: "Search",
      searchAria: "Search videos",
      emptyPlaylist: "No English lessons published yet.",
      emptySearchPre: "No videos for “",
      emptySearchPost: "”",
      ecoTitle: "Official ThisIsGusPro Ecosystem",
      cookieText:
        "No tracking cookies or third-party ad trackers. YouTube videos use youtube-nocookie.com only when you click play.",
      cookieOk: "Got it",
      copiedPrefix: "Copied: ",
      alertsTitle: "New Lesson Alerts",
      alertsTabPush: "Phone Push",
      alertsTabEmail: "Email",
      alertsTabWa: "WhatsApp",
      alertsLangLabel: "Language",
      alertsLangBoth: "Both (1 combined email)",
      pushLangBoth: "Both (1 alert)",
      pushEnable: "Notify Me on This Phone",
      pushUpdate: "Update Language",
      pushWorking: "Activating...",
      pushDisable: "Turn Off Alerts",
      pushActiveMsg: "Phone alerts are active on this device.",
      pushDisabledMsg: "Phone alerts turned off and removed.",
      pushBlockedMsg: "Notifications are blocked in your browser settings. Allow notifications for thisisguspro.com and tap again.",
      pushUnsupportedMsg: "This browser does not support push alerts — use Email or WhatsApp above.",
      pushIosTitle: "On iPhone (3 quick taps):",
      pushIosSteps:
        '1. Tap the Share button at the bottom of Safari. 2. Tap "Add to Home Screen". 3. Open the new ThisIsGusPro icon and tap "Notify Me on This Phone".',
      alertsSubmit: "Get Alerts",
      alertsSending: "Sending...",
      alertsConsentInstant:
        "I understand new lessons drop 3+ times a week (Mon/Wed/Fri + extras) and agree to receive email notifications. Unsubscribe in 1 click anytime.",
      alertsNeedEmail: "Please enter a valid email address.",
      alertsNeedConsent: "Please check the consent box to confirm email alerts.",
      waBothName: "ThisIsGusPro — Both Languages",
      waOpenChannel: "Open WhatsApp Channel",
      waPrivacyNote:
        "Private 1-way channel — your phone number stays hidden. Tap Follow, then tap the bell icon at the top.",
    },
    pt: {
      navSupport: "Apoiar",
      navVideos: "Vídeos e Aulas",
      navAlerts: "Avisos",
      navEcosystem: "Ecossistema",
      heroEyebrow: "ProTips & University",
      heroH1Pre: "Aulas práticas, ",
      heroH1Accent: "grátis",
      heroH1Post: " para todos.",
      heroLead:
        "Eu sou o Gus. Ensino tecnologia, ajustes para games, segurança online e habilidades práticas. Seu apoio mantém tudo gratuito.",
      ctaWatch: "Começar a Aprender",
      ctaSupport: "Apoie o Canal",
      donateTitle: "Apoie-nos",
      stripeTitle: "Cartão, Klarna e Amazon Pay",
      stripeBtn: "Abrir Checkout Stripe",
      paypalTitle: "PayPal",
      paypalBtn: "Apoiar via PayPal",
      pixTitle: "PIX (Brasil)",
      zelleTitle: "Zelle (EUA)",
      cashAppTitle: "Cash App",
      cashAppOpen: "Abrir Cash App",
      venmoTitle: "Venmo",
      venmoOpen: "Abrir Venmo",
      copyKey: "Copiar Chave",
      copyEmail: "Copiar E-mail",
      copyTag: "Copiar Tag",
      copyUser: "Copiar Usuário",
      supportNote:
        "Aviso de transparência: Contribuições em thisisguspro.com financiam aulas gratuitas, ferramentas de produção e hospedagem independente de Gustavo (ThisIsGusPro). São apoios voluntários ao criador, não doações dedutíveis de imposto.",
      videosTitle: "Vídeos ThisIsGusPro e ProTips",
      openPlaylist: "Playlist no YouTube",
      watchHere: "Assistir Aqui",
      openYoutube: "Assistir no YouTube",
      searchPlaceholder: "Buscar",
      searchAria: "Buscar vídeos",
      emptyPlaylist: "Nenhuma aula em português publicada ainda.",
      emptySearchPre: "Nenhum vídeo para “",
      emptySearchPost: "”",
      ecoTitle: "Ecossistema Oficial ThisIsGusPro",
      cookieText:
        "Sem cookies de rastreamento ou anúncios. Os vídeos usam youtube-nocookie.com apenas quando você clica para assistir.",
      cookieOk: "Entendi",
      copiedPrefix: "Copiado: ",
      alertsTitle: "Avisos de Novas Aulas",
      alertsTabPush: "Celular (Push)",
      alertsTabEmail: "E-mail",
      alertsTabWa: "WhatsApp",
      alertsLangLabel: "Idioma",
      alertsLangBoth: "Ambos (1 e-mail combinado)",
      pushLangBoth: "Ambos (1 aviso)",
      pushEnable: "Ativar Avisos Neste Celular",
      pushUpdate: "Atualizar Idioma",
      pushWorking: "Ativando...",
      pushDisable: "Desativar Avisos",
      pushActiveMsg: "Avisos no celular estão ativos neste aparelho.",
      pushDisabledMsg: "Avisos no celular desativados e removidos.",
      pushBlockedMsg: "As notificações estão bloqueadas no navegador. Permita notificações para thisisguspro.com e tente novamente.",
      pushUnsupportedMsg: "Este navegador não suporta notificações push — use E-mail ou WhatsApp acima.",
      pushIosTitle: "No iPhone (3 toques rápidos):",
      pushIosSteps:
        '1. Toque no botão Compartilhar na parte de baixo do Safari. 2. Toque em "Adicionar à Tela de Início". 3. Abra o ícone ThisIsGusPro e toque em "Ativar Avisos Neste Celular".',
      alertsSubmit: "Ativar Avisos",
      alertsSending: "Enviando...",
      alertsConsentInstant:
        "Entendo que novas aulas saem 3 ou mais vezes por semana (Seg/Qua/Sex + extras) e concordo em receber avisos por e-mail. Cancele com 1 clique quando quiser.",
      alertsNeedEmail: "Informe um endereço de e-mail válido.",
      alertsNeedConsent: "Marque a caixa de confirmação para ativar os avisos por e-mail.",
      waBothName: "ThisIsGusPro — Inglês + Português",
      waOpenChannel: "Abrir Canal no WhatsApp",
      waPrivacyNote:
        "Canal privado — ninguém vê seu número. Toque em Seguir e ative o sininho no topo.",
    },
  };

  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const kraken = initKrakenEngine(document.getElementById("krakenCanvas"), document.getElementById("heroStage"));

  const urlParams = new URLSearchParams(window.location.search);
  const urlLang = (urlParams.get("lang") || "").toLowerCase();
  const initialQuery = (urlParams.get("q") || "").trim();

  let currentLang =
    urlLang === "en" || urlLang === "pt"
      ? urlLang
      : (localStorage.getItem("guspro_lang") || "").toLowerCase();
  if (currentLang !== "en" && currentLang !== "pt") {
    currentLang = (navigator.language || "").toLowerCase().startsWith("pt") ? "pt" : "en";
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

  function escHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDate(iso, lang) {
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

  function bindCardEffects(root) {
    if (reduced || !root) return;
    root.querySelectorAll(".fx-card:not([data-fx-bound])").forEach((card) => {
      card.setAttribute("data-fx-bound", "1");
      const tint = parseFloat(card.getAttribute("data-tint") || "0");
      card.addEventListener("pointerenter", () => {
        kraken.setCardTarget(card.getBoundingClientRect(), tint);
      });
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = e.clientX - r.left;
        const py = e.clientY - r.top;
        card.style.setProperty("--mx", `${px}px`);
        card.style.setProperty("--my", `${py}px`);
        const rx = (py / r.height - 0.5) * -6.5;
        const ry = (px / r.width - 0.5) * 6.5;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
        kraken.setCardTarget(null, 0);
      });
    });
  }

  // Bilingual Video Index Cache + Instant Accent-Insensitive Search Engine
  const videoGrid = document.getElementById("videoGrid");
  const searchInput = document.getElementById("videoSearch");
  const searchClear = document.getElementById("videoSearchClear");
  const playlistBtn = document.getElementById("playlistBtn");
  const videoCache = { en: null, pt: null };
  let activeQuery = initialQuery;

  function syncUrlState() {
    if (!window.history || !window.history.replaceState) return;
    const params = new URLSearchParams(window.location.search);
    params.set("lang", currentLang);
    if (activeQuery) params.set("q", activeQuery);
    else params.delete("q");
    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? "?" + qs : ""}${window.location.hash}`;
    window.history.replaceState(null, "", nextUrl);
  }

  async function loadVideosForLang(lang) {
    if (videoCache[lang]) return videoCache[lang];
    const url =
      (videoGrid && videoGrid.getAttribute(lang === "pt" ? "data-pt-json" : "data-en-json")) ||
      `/videos.${lang}.json`;
    try {
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      videoCache[lang] = {
        playlistUrl: data.playlistUrl || "",
        videos: Array.isArray(data.videos) ? data.videos : [],
      };
    } catch {
      videoCache[lang] = { playlistUrl: "", videos: [] };
    }
    return videoCache[lang];
  }

  function scoreVideo(v, tokens) {
    const tStr = v.searchTitle || normalizeSearch(v.title);
    const cStr = v.searchChapters || "";
    const gStr = v.searchTags || "";
    const dStr = v.searchDesc || normalizeSearch(v.description);
    const combined = `${tStr} ${cStr} ${gStr} ${dStr}`;
    const words = combined.split(" ").filter(Boolean);

    let score = 0;
    for (const tok of tokens) {
      const matched = words.some((w) => w.startsWith(tok)) || combined.includes(tok);
      if (!matched) return 0;
      if (tStr.includes(tok)) score += 40;
      if (cStr.includes(tok)) score += 25;
      if (gStr.includes(tok)) score += 18;
      if (dStr.includes(tok)) score += 10;
    }
    return score || 1;
  }

  async function renderVideos() {
    if (!videoGrid) return;
    const lang = currentLang;
    const dict = I18N[lang];
    const dataset = await loadVideosForLang(lang);
    if (lang !== currentLang) return;

    if (playlistBtn) {
      const fallbackUrl = playlistBtn.getAttribute(lang === "pt" ? "data-pt-url" : "data-en-url");
      const targetUrl = dataset.playlistUrl || fallbackUrl;
      if (targetUrl) playlistBtn.href = targetUrl;
    }

    const qNorm = normalizeSearch(activeQuery);
    const tokens = qNorm ? qNorm.split(" ").filter(Boolean) : [];
    let list = dataset.videos;
    if (tokens.length) {
      list = dataset.videos
        .map((v) => ({ v, s: scoreVideo(v, tokens) }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s)
        .map((x) => x.v);
    }

    if (!list.length) {
      const msg = tokens.length
        ? `${dict.emptySearchPre}${escHtml(activeQuery)}${dict.emptySearchPost}`
        : escHtml(dict.emptyPlaylist);
      videoGrid.innerHTML = `<div class="fx-card video-empty">${msg}</div>`;
      return;
    }

    videoGrid.innerHTML = list
      .map(
        (v) => `
          <article class="fx-card video-card" data-tint="1.6">
            <a class="video-thumb-wrap" href="${escHtml(v.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escHtml(v.title)}">
              <img src="${escHtml(v.thumbnail)}" alt="${escHtml(v.title)}" loading="lazy" width="480" height="270" />
            </a>
            <div class="video-body">
              ${v.publishedAt ? `<div class="video-date">${escHtml(formatDate(v.publishedAt, lang))}</div>` : ""}
              <h3 class="video-title">${escHtml(v.title)}</h3>
              ${v.description ? `<p class="video-desc">${escHtml(v.description)}</p>` : ""}
              <div class="card-actions">
                <a class="btn btn-primary btn-burst" href="${escHtml(v.url)}" target="_blank" rel="noopener noreferrer">${escHtml(dict.openYoutube)}</a>
                <button type="button" class="btn btn-secondary" data-video-id="${escHtml(v.id)}" data-video-title="${escHtml(v.title)}" data-video-url="${escHtml(v.url)}">${escHtml(dict.watchHere)}</button>
              </div>
            </div>
          </article>`
      )
      .join("");
    bindCardEffects(videoGrid);
  }

  // Accessible Liquid Toast
  const toastEl = document.getElementById("toast");
  const toastTextEl = document.getElementById("toastText");
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl || !toastTextEl) return;
    toastTextEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2700);
  }

  function spawnBurst(x, y) {
    if (reduced) return;
    const colors = ["#00f0d4", "#4cfce5", "#ff4d2e", "#ffffff"];
    for (let i = 0; i < 14; i++) {
      const dot = document.createElement("span");
      dot.className = "spark-dot";
      dot.style.left = `${x}px`;
      dot.style.top = `${y}px`;
      dot.style.background = colors[i % colors.length];
      document.body.appendChild(dot);
      const angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.35;
      const dist = 34 + Math.random() * 52;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      const anim = dot.animate(
        [
          { transform: "translate(-50%, -50%) scale(1)", opacity: 1 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.15)`, opacity: 0 },
        ],
        { duration: 540 + Math.random() * 180, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
      );
      anim.onfinish = () => dot.remove();
    }
  }

  function applyLang(lang, updateUrl = true) {
    currentLang = lang === "pt" ? "pt" : "en";
    localStorage.setItem("guspro_lang", currentLang);
    document.documentElement.lang = currentLang === "pt" ? "pt-BR" : "en";
    const dict = I18N[currentLang];
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key && dict[key]) el.textContent = dict[key];
    });
    const langBtn = document.getElementById("langToggle");
    if (langBtn) langBtn.textContent = currentLang === "pt" ? "EN" : "PT-BR";

    document.querySelectorAll("[data-lang-tab]").forEach((tab) => {
      const active = tab.getAttribute("data-lang-tab") === currentLang;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });

    if (searchInput) {
      searchInput.placeholder = dict.searchPlaceholder;
      searchInput.setAttribute("aria-label", dict.searchAria);
    }

    if (updateUrl) syncUrlState();
    syncAlertConsentCopy();
    if (typeof syncPushButtons === "function") syncPushButtons();
    renderVideos();
  }

  // New-Lesson Email Alerts (Cloudflare Pages Functions + D1)
  const alertsForm = document.getElementById("alertsForm");
  const alertEmail = document.getElementById("alertEmail");
  const alertConsent = document.getElementById("alertConsent");
  const alertConsentText = document.getElementById("alertConsentText");
  const alertSubmitBtn = document.getElementById("alertSubmitBtn");
  const alertStatus = document.getElementById("alertStatus");
  let alertLangChoice = currentLang === "pt" ? "pt" : "en";

  function syncAlertButtons() {
    document.querySelectorAll("[data-alert-lang]").forEach((b) => {
      const on = b.getAttribute("data-alert-lang") === alertLangChoice;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function syncAlertConsentCopy() {
    if (!alertConsentText) return;
    const dict = I18N[currentLang];
    alertConsentText.textContent = dict.alertsConsentInstant;
    syncAlertButtons();
  }

  document.querySelectorAll("[data-alert-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      alertLangChoice = btn.getAttribute("data-alert-lang") || "en";
      syncAlertButtons();
    });
  });

  document.querySelectorAll("[data-alert-channel]").forEach((tab) => {
    tab.addEventListener("click", () => {
      const ch = tab.getAttribute("data-alert-channel") || "push";
      document.querySelectorAll("[data-alert-channel]").forEach((t) => {
        const on = t.getAttribute("data-alert-channel") === ch;
        t.classList.toggle("active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
      });
      document.querySelectorAll("[data-alert-panel]").forEach((p) => {
        p.hidden = p.getAttribute("data-alert-panel") !== ch;
      });
    });
  });

  // One-Tap W3C VAPID Phone Push Alerts ($0/mo, Cloudflare D1)
  const pushPanel = document.getElementById("alertsPush");
  const pushEnableBtn = document.getElementById("pushEnableBtn");
  const pushDisableBtn = document.getElementById("pushDisableBtn");
  const pushStatus = document.getElementById("pushStatus");
  const pushIosGuide = document.getElementById("pushIosGuide");
  let pushLangChoice = currentLang === "pt" ? "pt" : "en";
  let pushActive = false;

  function urlBase64ToUint8Array(base64String) {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
    const raw = atob(base64);
    const arr = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
    return arr;
  }

  function isIosSafariNotStandalone() {
    const ua = navigator.userAgent || "";
    const isIos = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    return isIos && !standalone;
  }

  function syncPushButtons() {
    document.querySelectorAll("[data-push-lang]").forEach((b) => {
      const on = b.getAttribute("data-push-lang") === pushLangChoice;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (pushEnableBtn) {
      pushEnableBtn.textContent = pushActive ? I18N[currentLang].pushUpdate : I18N[currentLang].pushEnable;
    }
    if (pushDisableBtn) pushDisableBtn.hidden = !pushActive;
  }

  document.querySelectorAll("[data-push-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      pushLangChoice = btn.getAttribute("data-push-lang") || "en";
      syncPushButtons();
    });
  });

  async function initPushState() {
    if (!pushPanel || !pushEnableBtn) return;
    if (isIosSafariNotStandalone() && pushIosGuide) {
      pushIosGuide.hidden = false;
    }
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) return;
    try {
      const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        pushActive = true;
        const savedLang = localStorage.getItem("guspro_push_lang");
        if (savedLang === "en" || savedLang === "pt" || savedLang === "both") pushLangChoice = savedLang;
        syncPushButtons();
        if (pushStatus) {
          pushStatus.hidden = false;
          pushStatus.className = "alerts-status ok";
          pushStatus.textContent = I18N[currentLang].pushActiveMsg;
        }
      }
    } catch {
      // ignore initial registration errors cleanly
    }
  }

  if (pushPanel && pushEnableBtn && pushStatus) {
    pushEnableBtn.addEventListener("click", async () => {
      const dict = I18N[currentLang];
      pushStatus.hidden = false;
      pushStatus.className = "alerts-status";

      if (isIosSafariNotStandalone()) {
        if (pushIosGuide) pushIosGuide.hidden = false;
        pushStatus.classList.add("err");
        pushStatus.textContent = dict.pushIosTitle + " " + dict.pushIosSteps;
        return;
      }
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        pushStatus.classList.add("err");
        pushStatus.textContent = dict.pushUnsupportedMsg;
        return;
      }

      pushEnableBtn.disabled = true;
      pushEnableBtn.textContent = dict.pushWorking;
      try {
        const perm = await Notification.requestPermission();
        if (perm !== "granted") {
          pushStatus.classList.add("err");
          pushStatus.textContent = dict.pushBlockedMsg;
          return;
        }
        const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
        await navigator.serviceWorker.ready;
        const vapidKey = pushPanel.getAttribute("data-vapid-key") || "";
        let sub = await reg.pushManager.getSubscription();
        if (!sub) {
          sub = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(vapidKey),
          });
        }
        const subJson = sub.toJSON();
        const res = await fetch("/api/push-subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            endpoint: subJson.endpoint,
            keys: subJson.keys,
            lang: pushLangChoice,
            ui_lang: currentLang,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok) {
          pushActive = true;
          localStorage.setItem("guspro_push_lang", pushLangChoice);
          pushStatus.classList.add("ok");
          pushStatus.textContent = data.message || dict.pushActiveMsg;
        } else {
          pushStatus.classList.add("err");
          pushStatus.textContent = data.error || "Could not activate alerts.";
        }
      } catch {
        pushStatus.classList.add("err");
        pushStatus.textContent = dict.pushUnsupportedMsg;
      } finally {
        pushEnableBtn.disabled = false;
        syncPushButtons();
      }
    });
  }

  if (pushDisableBtn && pushStatus) {
    pushDisableBtn.addEventListener("click", async () => {
      const dict = I18N[currentLang];
      try {
        const reg = await navigator.serviceWorker.getRegistration("/");
        const sub = reg ? await reg.pushManager.getSubscription() : null;
        if (sub) {
          const endpoint = sub.endpoint;
          await sub.unsubscribe();
          await fetch("/api/push-unsubscribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ endpoint }),
          });
        }
        pushActive = false;
        localStorage.removeItem("guspro_push_lang");
        syncPushButtons();
        pushStatus.hidden = false;
        pushStatus.className = "alerts-status ok";
        pushStatus.textContent = dict.pushDisabledMsg;
      } catch {
        // ignore
      }
    });
  }

  initPushState();

  if (alertsForm && alertEmail && alertConsent && alertSubmitBtn && alertStatus) {
    alertsForm.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const dict = I18N[currentLang];
      const emailVal = alertEmail.value
        .normalize("NFKC")
        .replace(/[\s\u00A0\u200B-\u200F\u202A-\u202E\u2060\uFEFF]+/g, "")
        .toLowerCase();
      alertEmail.value = emailVal;
      alertStatus.hidden = false;
      alertStatus.className = "alerts-status";

      if (!emailVal || !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(emailVal)) {
        alertStatus.classList.add("err");
        alertStatus.textContent = dict.alertsNeedEmail;
        alertEmail.focus();
        return;
      }
      if (!alertConsent.checked) {
        alertStatus.classList.add("err");
        alertStatus.textContent = dict.alertsNeedConsent;
        alertConsent.focus();
        return;
      }

      alertSubmitBtn.disabled = true;
      alertSubmitBtn.textContent = dict.alertsSending;
      const hp = alertsForm.querySelector('input[name="website"]');

      try {
        const res = await fetch("/api/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: emailVal,
            lang: alertLangChoice,
            cadence: "instant",
            consent: true,
            ui_lang: currentLang,
            website: hp ? hp.value : "",
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok) {
          alertStatus.classList.add("ok");
          alertStatus.textContent = data.message || "Check your inbox to confirm!";
          alertEmail.value = "";
          alertConsent.checked = false;
        } else {
          alertStatus.classList.add("err");
          alertStatus.textContent = data.error || "Could not save subscription. Please try again.";
        }
      } catch {
        alertStatus.classList.add("err");
        alertStatus.textContent =
          currentLang === "pt"
            ? "Não foi possível conectar agora. Tente novamente."
            : "Connection error. Please try again.";
      } finally {
        alertSubmitBtn.disabled = false;
        alertSubmitBtn.textContent = I18N[currentLang].alertsSubmit;
      }
    });
  }

  function setThemeDOM(theme) {
    const t = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", t);
    localStorage.setItem("guspro_theme", t);
    const btn = document.getElementById("themeToggle");
    if (btn) btn.textContent = t === "dark" ? "Daylight" : "Night";
    kraken.setTheme(t === "light");
  }

  function switchThemeWithInkSplash(ev) {
    const cur = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    const next = cur === "dark" ? "light" : "dark";
    const cx = ev && typeof ev.clientX === "number" ? ev.clientX : window.innerWidth - 60;
    const cy = ev && typeof ev.clientY === "number" ? ev.clientY : 36;
    document.documentElement.style.setProperty("--ink-x", `${cx}px`);
    document.documentElement.style.setProperty("--ink-y", `${cy}px`);
    kraken.triggerInkPlume(cx, cy);

    if (!reduced && typeof document.startViewTransition === "function") {
      document.startViewTransition(() => setThemeDOM(next));
    } else {
      setThemeDOM(next);
    }
  }

  bindCardEffects(document);

  if (!reduced) {
    document.querySelectorAll(".btn-primary").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const dx = ((e.clientX - (r.left + r.width / 2)) / r.width) * 10;
        const dy = ((e.clientY - (r.top + r.height / 2)) / r.height) * 8;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  const ribbonBar = document.getElementById("scrollRibbonBar");
  function updateScrollBar() {
    if (!ribbonBar) return;
    const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    ribbonBar.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / maxS))})`;
  }
  window.addEventListener("scroll", updateScrollBar, { passive: true });
  updateScrollBar();

  if (!reduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
  }

  if (searchInput) {
    searchInput.value = activeQuery;
    if (searchClear) searchClear.hidden = !activeQuery;
    searchInput.addEventListener("input", () => {
      activeQuery = searchInput.value.trim();
      if (searchClear) searchClear.hidden = !activeQuery;
      syncUrlState();
      renderVideos();
    });
  }
  if (searchClear && searchInput) {
    searchClear.addEventListener("click", () => {
      searchInput.value = "";
      activeQuery = "";
      searchClear.hidden = true;
      syncUrlState();
      renderVideos();
      searchInput.focus();
    });
  }

  document.querySelectorAll("[data-lang-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-lang-tab");
      if (target && target !== currentLang) applyLang(target, true);
    });
  });

  document.addEventListener("click", async (ev) => {
    const copyBtn = ev.target.closest("[data-copy]");
    if (copyBtn) {
      const val = copyBtn.getAttribute("data-copy") || "";
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(val);
        } else {
          const ta = document.createElement("textarea");
          ta.value = val;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
        }
        showToast(I18N[currentLang].copiedPrefix + val);
        spawnBurst(ev.clientX, ev.clientY);
        kraken.pulse(ev.clientX, ev.clientY, 1.3);
      } catch {
        showToast(val);
      }
      return;
    }

    const playBtn = ev.target.closest("[data-video-id]");
    if (playBtn) {
      const vid = playBtn.getAttribute("data-video-id");
      const title = playBtn.getAttribute("data-video-title") || "ThisIsGusPro Video";
      const url = playBtn.getAttribute("data-video-url") || "";
      openVideoModal(vid, title, url);
    }
  });

  const modal = document.getElementById("videoModal");
  const modalTitle = document.getElementById("videoModalTitle");
  const modalYtLink = document.getElementById("videoModalYtLink");
  const modalFrame = document.getElementById("videoModalFrame");
  const modalClose = document.getElementById("videoModalClose");

  function openVideoModal(videoId, title, url) {
    if (!modal || !modalFrame || !videoId) return;
    if (modalTitle) modalTitle.textContent = title;
    if (modalYtLink) {
      modalYtLink.href = url || `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
    }
    // Never pass autoplay=1: YouTube excludes autoplay embeds from views & YPP watch hours.
    modalFrame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?rel=0`;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  }

  function closeVideoModal() {
    if (!modal || !modalFrame) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    modalFrame.src = "about:blank";
  }

  if (modalClose) modalClose.addEventListener("click", closeVideoModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeVideoModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeVideoModal();
  });

  const langBtn = document.getElementById("langToggle");
  if (langBtn) langBtn.addEventListener("click", () => applyLang(currentLang === "pt" ? "en" : "pt", true));

  const themeBtn = document.getElementById("themeToggle");
  if (themeBtn) themeBtn.addEventListener("click", switchThemeWithInkSplash);

  const cookieBar = document.getElementById("cookieBar");
  const cookieAccept = document.getElementById("cookieAccept");
  if (cookieBar && localStorage.getItem("guspro_notice_ok") === "1") {
    cookieBar.classList.add("hidden");
  }
  if (cookieAccept) {
    cookieAccept.addEventListener("click", () => {
      localStorage.setItem("guspro_notice_ok", "1");
      if (cookieBar) cookieBar.classList.add("hidden");
    });
  }

  const savedTheme = localStorage.getItem("guspro_theme");
  setThemeDOM(savedTheme === "light" ? "light" : "dark");
  applyLang(currentLang, false);
})();
