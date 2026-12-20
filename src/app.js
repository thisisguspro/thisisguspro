import { initKrakenEngine } from "/kraken-sdf-engine.js";

(() => {
  const I18N = {
    en: {
      navSupport: "Support Vault",
      navVideos: "ProTips & Lessons",
      navEcosystem: "Ecosystem",
      heroEyebrow: "Live GPU Bioluminescent Studio",
      heroTitleLead: "Practical AI, Tech & Creator Lessons by ",
      heroLead:
        "Independent tutorials, University lessons, and creative-coded web systems built in public. Move your cursor to guide the octopus, watch the live ProTips playlist below, or support free lessons directly.",
      ctaWatch: "Watch Latest Lessons",
      ctaSupport: "Open Support Vault",
      stageHint: "Interactive SDF Kraken — move, click & scroll",
      donateTitle: "Support Vault — Verified Channels",
      donateSub:
        "Every handle below is real and verified across the US, Brazil, and worldwide. Hover any card and watch the creature react.",
      stripeTitle: "Card, Klarna & Amazon Pay",
      stripeDesc: "Secure hosted Stripe checkout supporting credit/debit cards, Klarna, and Amazon Pay.",
      stripeBtn: "Open Stripe Checkout",
      paypalTitle: "PayPal",
      paypalDesc: "Direct international support via PayPal.me.",
      paypalBtn: "Donate via PayPal",
      pixTitle: "PIX (Brazil)",
      pixDesc: "Instant zero-fee transfer from any Brazilian bank.",
      zelleTitle: "Zelle (US Bank)",
      zelleDesc: "Instant bank-to-bank transfer inside the United States.",
      cashAppTitle: "Cash App",
      cashAppDesc: "Copy the cashtag or open Cash App directly.",
      cashAppOpen: "Open Cash App",
      venmoTitle: "Venmo",
      venmoDesc: "Copy the handle or open Venmo directly.",
      venmoOpen: "Open Venmo",
      copyKey: "Copy Key",
      copyEmail: "Copy Email",
      copyTag: "Copy Tag",
      copyUser: "Copy Username",
      supportNote:
        "Transparency notice: Contributions on thisisguspro.com directly fund free educational lessons, production tools, and independent hosting by Gustavo (This Is Gus Pro). These creator contributions are voluntary and not tax-deductible charitable donations.",
      videosTitle: "GusPro Videos & University ProTips",
      videosSub:
        "Automatically synced from the official YouTube ProTips playlist. New full lessons appear here right after publishing.",
      openPlaylist: "Open Full YouTube Playlist",
      watchHere: "Watch Here",
      openYoutube: "YouTube",
      ecoTitle: "Official GusPro Ecosystem",
      cookieText:
        "Zero tracking cookies or third-party ad trackers are used on thisisguspro.com. Embedded YouTube videos use youtube-nocookie.com only when you click play.",
      cookieOk: "Got it",
      copiedPrefix: "Copied: ",
    },
    pt: {
      navSupport: "Apoiar",
      navVideos: "Videos e Aulas",
      navEcosystem: "Ecossistema",
      heroEyebrow: "Estudio GPU Bioluminescente Ao Vivo",
      heroTitleLead: "Aulas Praticas de IA, Tech e Criacao por ",
      heroLead:
        "Tutoriais independentes, aulas completas da Universidade e sistemas web autorais. Mova o cursor para guiar o polvo interativo, assista a playlist oficial ProTips abaixo ou apoie as aulas gratuitas.",
      ctaWatch: "Assistir Aulas",
      ctaSupport: "Abrir Cofre de Apoio",
      stageHint: "Polvo SDF Interativo — mova, clique e role",
      donateTitle: "Formas Oficiais de Apoiar o GusPro",
      donateSub:
        "Todos os canais abaixo sao oficiais e verificados no Brasil, nos EUA e no exterior. Passe o mouse nos cards para interagir.",
      stripeTitle: "Cartao, Klarna e Amazon Pay",
      stripeDesc: "Checkout seguro hospedado na Stripe com cartao, Klarna e Amazon Pay.",
      stripeBtn: "Abrir Checkout Stripe",
      paypalTitle: "PayPal",
      paypalDesc: "Apoio internacional direto via PayPal.me.",
      paypalBtn: "Apoiar via PayPal",
      pixTitle: "PIX (Brasil)",
      pixDesc: "Transferencia instantanea sem taxas de qualquer banco brasileiro.",
      zelleTitle: "Zelle (EUA)",
      zelleDesc: "Transferencia instantanea entre bancos nos Estados Unidos.",
      cashAppTitle: "Cash App",
      cashAppDesc: "Copie a tag ou abra direto no Cash App.",
      cashAppOpen: "Abrir Cash App",
      venmoTitle: "Venmo",
      venmoDesc: "Copie o usuario ou abra direto no Venmo.",
      venmoOpen: "Abrir Venmo",
      copyKey: "Copiar Chave",
      copyEmail: "Copiar E-mail",
      copyTag: "Copiar Tag",
      copyUser: "Copiar Usuario",
      supportNote:
        "Aviso de transparencia: Contribuicoes em thisisguspro.com financiam aulas gratuitas, ferramentas de producao e hospedagem independente de Gustavo (This Is Gus Pro). Sao apoios voluntarios ao criador, nao doacoes dedutiveis de imposto.",
      videosTitle: "Videos GusPro e Aulas ProTips",
      videosSub:
        "Sincronizado automaticamente com a playlist oficial ProTips no YouTube. Cada nova aula publicada aparece aqui.",
      openPlaylist: "Abrir Playlist no YouTube",
      watchHere: "Assistir Aqui",
      openYoutube: "YouTube",
      ecoTitle: "Ecossistema Oficial GusPro",
      cookieText:
        "Nao usamos cookies de rastreamento nem anuncios em thisisguspro.com. Videos do YouTube usam youtube-nocookie.com apenas quando voce clica para assistir.",
      cookieOk: "Entendi",
      copiedPrefix: "Copiado: ",
    },
  };

  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Boot unified single-pass GPU SDF Octopus + Abyssal Fluid engine
  const kraken = initKrakenEngine(document.getElementById("krakenCanvas"), document.getElementById("heroStage"));

  let currentLang = (localStorage.getItem("guspro_lang") || "").toLowerCase();
  if (currentLang !== "en" && currentLang !== "pt") {
    currentLang = (navigator.language || "").toLowerCase().startsWith("pt") ? "pt" : "en";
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

  // Celebratory Cyan/Vermilion Particle Burst on Copy/Support Click (DfMXIvrG9Fq)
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

  function applyLang(lang) {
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
  }

  function setThemeDOM(theme) {
    const t = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", t);
    localStorage.setItem("guspro_theme", t);
    const btn = document.getElementById("themeToggle");
    if (btn) btn.textContent = t === "dark" ? "Ink -> Daylight" : "Ink -> Abyss";
    kraken.setTheme(t === "light");
  }

  // Radial Ink-Splash Theme Morph (Dfi-rt5jt_r + Dame Muse Octopus Ink Plume)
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

  // 3D Tilt + Specular Spotlight + Octopus Tentacle Reach on Hover
  if (!reduced) {
    document.querySelectorAll(".fx-card").forEach((card) => {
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
        const rx = ((py / r.height) - 0.5) * -6.5;
        const ry = ((px / r.width) - 0.5) * 6.5;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
        kraken.setCardTarget(null, 0);
      });
    });

    // Subtle magnetic spring pull on primary buttons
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

  // Scroll Progress Ribbon + Reveal Choreography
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

  // Copy & Play Click Handlers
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
      const title = playBtn.getAttribute("data-video-title") || "GusPro Video";
      openVideoModal(vid, title);
    }
  });

  // Cinema Modal (privacy-enhanced youtube-nocookie.com)
  const modal = document.getElementById("videoModal");
  const modalTitle = document.getElementById("videoModalTitle");
  const modalFrame = document.getElementById("videoModalFrame");
  const modalClose = document.getElementById("videoModalClose");

  function openVideoModal(videoId, title) {
    if (!modal || !modalFrame || !videoId) return;
    if (modalTitle) modalTitle.textContent = title;
    modalFrame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`;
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
  if (langBtn) langBtn.addEventListener("click", () => applyLang(currentLang === "pt" ? "en" : "pt"));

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

  // Default to Abyssal Bioluminescent Dark so the GPU SDF Cyan Octopus shines immediately
  const savedTheme = localStorage.getItem("guspro_theme");
  setThemeDOM(savedTheme === "light" ? "light" : "dark");
  applyLang(currentLang);
})();
