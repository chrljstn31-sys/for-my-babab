(() => {
  "use strict";

  const config = window.SITE_CONFIG || {};
  const ITEM_KEYS = ["note", "letter", "drawing", "postcard", "heartCard"];
  const ITEM_ICONS = ["💌", "📜", "🎨", "📮", "💗"];

  const state = {
    opened: [false, false, false, false, false],
    activeItemIndex: -1,
    envelopeStage: "ribbon", // "ribbon" -> "flap" -> "papers"
    isTransitioning: false,
    musicReady: false,
    musicAvailable: true,
    musicStarted: false,
    musicMutedByUser: false,
    pausedForVideo: false,
    ytPlayer: null,
    ytApiPromise: null
  };

  // =========================================================================
  // HELPERS
  // =========================================================================

  function getKitty() {
    return config.KITTY || window.KITTY || {};
  }

  function getMusic() {
    return config.MUSIC || window.MUSIC || {};
  }

  function getDrawing() {
    return config.DRAWING || window.DRAWING || {};
  }

  function getVideo() {
    return config.VIDEO || window.VIDEO || {};
  }

  function formatText(value) {
    if (typeof value !== "string") return "";
    return value
      .replace(/\{herNickname\}/g, config.herNickname || "My Baby Ken")
      .replace(/\{myName\}/g, config.myName || "Tin");
  }

  function createSvgUse(symbolId, className = "") {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    if (className) svg.setAttribute("class", className);
    svg.setAttribute("aria-hidden", "true");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", `#${symbolId}`);
    svg.appendChild(use);
    return svg;
  }

  function attachOptionalSticker(imgEl, path, onLoadExtra) {
    if (!imgEl) return;
    const clean = typeof path === "string" ? path.trim() : "";
    if (!clean) {
      imgEl.classList.add("is-hidden");
      return;
    }
    imgEl.addEventListener("load", () => {
      if (imgEl.naturalWidth > 0) {
        imgEl.classList.remove("is-hidden");
        if (typeof onLoadExtra === "function") onLoadExtra();
      }
    });
    imgEl.addEventListener("error", () => {
      imgEl.classList.add("is-hidden");
    });
    imgEl.src = clean;
  }

  function spawnBurst(originX, originY, count = 20) {
    const layer = document.getElementById("burst-layer");
    if (!layer) return;
    const kitty = getKitty();
    const bowList = [kitty.bow, kitty.bowPink, kitty.bowRed].filter((u) => typeof u === "string" && u.trim());

    for (let i = 0; i < count; i += 1) {
      const el = document.createElement("div");
      el.className = "burst-particle";

      const useBow = bowList.length > 0 && i % 4 === 2;
      const symbol = i % 4 === 0 ? "icon-sparkle" : "icon-heart";
      const size = useBow ? 22 + Math.random() * 14 : symbol === "icon-sparkle" ? 16 + Math.random() * 14 : 18 + Math.random() * 18;
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const distance = 60 + Math.random() * 150;
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance - 50;
      const rot = (Math.random() - 0.5) * 60;
      const dur = 0.9 + Math.random() * 0.6;
      const endScale = 0.75 + Math.random() * 0.5;

      el.style.left = `${originX}px`;
      el.style.top = `${originY}px`;
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.setProperty("--tx", `${tx.toFixed(1)}px`);
      el.style.setProperty("--ty", `${ty.toFixed(1)}px`);
      el.style.setProperty("--rot", `${rot.toFixed(1)}deg`);
      el.style.setProperty("--dur", `${dur.toFixed(2)}s`);
      el.style.setProperty("--end-scale", endScale.toFixed(2));

      if (useBow) {
        const img = document.createElement("img");
        img.src = bowList[i % bowList.length].trim();
        img.alt = "";
        img.setAttribute("aria-hidden", "true");
        el.appendChild(img);
      } else {
        el.appendChild(createSvgUse(symbol));
      }
      layer.appendChild(el);
      window.setTimeout(() => el.remove(), dur * 1000 + 80);
    }
  }

  function initAmbientParticles() {
    const layer = document.getElementById("ambient-layer");
    if (!layer) return;
    const kitty = getKitty();
    const bowList = [kitty.bow, kitty.bowPink, kitty.bowRed].filter((u) => typeof u === "string" && u.trim());
    const hasMini = typeof kitty.mini === "string" && kitty.mini.trim() !== "";

    const count = 16;
    for (let i = 0; i < count; i += 1) {
      const p = document.createElement("div");
      p.className = "ambient-particle";
      const isMiniKitty = hasMini && i % 5 === 3;
      const isBow = !isMiniKitty && bowList.length > 0 && i % 4 === 1;
      const isFlower = !isMiniKitty && !isBow && i % 5 === 2;
      const isSparkle = !isMiniKitty && !isBow && !isFlower && i % 3 === 0;
      const size = isMiniKitty ? 26 + (i % 2) * 6 : isBow ? 22 + (i % 2) * 6 : isSparkle ? 14 + (i % 3) * 4 : 18 + (i % 4) * 5;
      p.style.width = `${size}px`;
      p.style.height = `${size}px`;
      p.style.left = `${((i * 6.5) % 94) + 3}%`;
      p.style.animationDuration = `${13 + (i % 5) * 3}s`;
      p.style.animationDelay = `${-(i * 1.7)}s`;
      p.style.setProperty("--drift-x", `${(i % 2 === 0 ? 1 : -1) * (14 + (i % 3) * 8)}px`);
      p.style.setProperty("--spin", `${(i % 2 === 0 ? 1 : -1) * 18}deg`);
      p.style.setProperty("--max-opacity", isMiniKitty ? "0.42" : isBow ? "0.46" : isSparkle ? "0.5" : "0.38");

      if (isMiniKitty) {
        const img = document.createElement("img");
        img.src = kitty.mini.trim();
        img.alt = "";
        img.setAttribute("aria-hidden", "true");
        p.appendChild(img);
      } else if (isBow) {
        const bowImg = document.createElement("img");
        bowImg.src = bowList[i % bowList.length].trim();
        bowImg.alt = "";
        bowImg.setAttribute("aria-hidden", "true");
        p.appendChild(bowImg);
      } else {
        p.appendChild(createSvgUse(isFlower ? "icon-flower" : isSparkle ? "icon-sparkle" : "icon-heart"));
      }
      layer.appendChild(p);
    }
  }

  // =========================================================================
  // BACKGROUND MUSIC MANAGER (music/ folder + optional playlist)
  // =========================================================================

  function initMusicManager() {
    const audio = document.getElementById("bg-music");
    const toggleBtn = document.getElementById("music-toggle-btn");
    const statusIcon = document.getElementById("music-status-icon");
    const musicCfg = getMusic();

    const rawPlaylist =
      Array.isArray(musicCfg.playlist) && musicCfg.playlist.length > 0
        ? musicCfg.playlist
        : musicCfg.file
        ? [musicCfg.file]
        : [];
    const playlist = rawPlaylist
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean);

    if (!audio || !toggleBtn || playlist.length === 0) {
      state.musicAvailable = false;
      console.log("Add your song at music/music.mp3");
      return;
    }

    const targetVol = typeof musicCfg.volume === "number" ? musicCfg.volume : 0.35;
    const fadeMs = 2000;
    const shouldLoop = musicCfg.loop !== false;
    const gestureEvents = ["click", "pointerdown", "pointerup", "touchend", "keydown", "dragstart"];
    let trackIndex = 0;
    let failedTracks = 0;
    let missingLogged = false;

    audio.loop = shouldLoop && playlist.length === 1;

    function updateMuteButtonUI() {
      toggleBtn.classList.toggle("is-muted", state.musicMutedByUser);
      toggleBtn.setAttribute("aria-pressed", state.musicMutedByUser ? "true" : "false");
      if (statusIcon) {
        statusIcon.textContent = state.musicMutedByUser ? "✕" : "♪";
      }
    }

    function fadeInVolume() {
      try {
        audio.volume = 0;
      } catch (_) {
        // iOS Safari ignores programmatic volume changes; ignore safely.
        return;
      }
      const start = performance.now();
      function step(now) {
        if (state.musicMutedByUser || state.pausedForVideo || audio.paused) return;
        const progress = Math.min(1, (now - start) / fadeMs);
        try {
          audio.volume = targetVol * progress;
        } catch (_) {
          return;
        }
        if (progress < 1) {
          window.requestAnimationFrame(step);
        }
      }
      window.requestAnimationFrame(step);
    }

    function removeGestureListeners() {
      gestureEvents.forEach((evt) => {
        window.removeEventListener(evt, handleFirstGesture, true);
      });
    }

    function handleFirstGesture() {
      if (!state.musicAvailable || state.musicStarted || state.musicMutedByUser || state.pausedForVideo) {
        return;
      }
      try {
        audio.volume = 0;
      } catch (_) {}
      const playResult = audio.play();
      if (playResult && typeof playResult.then === "function") {
        playResult
          .then(() => {
            state.musicStarted = true;
            removeGestureListeners();
            fadeInVolume();
          })
          .catch(() => {
            // Browser blocked before gesture settled; retry on next interaction.
          });
      } else {
        state.musicStarted = true;
        removeGestureListeners();
        fadeInVolume();
      }
    }

    audio.addEventListener("canplay", () => {
      state.musicReady = true;
      toggleBtn.classList.remove("is-hidden");
      updateMuteButtonUI();
    });

    audio.addEventListener("ended", () => {
      if (playlist.length <= 1 || state.musicMutedByUser || state.pausedForVideo) return;
      if (trackIndex + 1 < playlist.length) {
        trackIndex += 1;
      } else if (shouldLoop) {
        trackIndex = 0;
      } else {
        return;
      }
      audio.src = playlist[trackIndex];
      const p = audio.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    });

    audio.addEventListener("error", () => {
      failedTracks += 1;
      if (failedTracks < playlist.length) {
        trackIndex = (trackIndex + 1) % playlist.length;
        audio.src = playlist[trackIndex];
        return;
      }
      state.musicAvailable = false;
      toggleBtn.classList.add("is-hidden");
      removeGestureListeners();
      if (!missingLogged) {
        missingLogged = true;
        console.log("Add your song at music/music.mp3");
      }
    });

    toggleBtn.classList.remove("is-hidden");
    updateMuteButtonUI();

    toggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!state.musicAvailable) return;
      state.musicMutedByUser = !state.musicMutedByUser;
      updateMuteButtonUI();

      if (state.musicMutedByUser) {
        audio.pause();
      } else if (!state.pausedForVideo) {
        const p = audio.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            state.musicStarted = true;
            removeGestureListeners();
            try {
              audio.volume = targetVol;
            } catch (_) {}
          }).catch(() => {});
        }
      }
    });

    gestureEvents.forEach((evt) => {
      window.addEventListener(evt, handleFirstGesture, { capture: true, passive: true });
    });

    audio.src = playlist[0];
  }

  function pauseMusicForVideo() {
    const audio = document.getElementById("bg-music");
    state.pausedForVideo = true;
    if (audio && !audio.paused) {
      audio.pause();
    }
  }

  function resumeMusicAfterVideo() {
    const audio = document.getElementById("bg-music");
    state.pausedForVideo = false;
    if (!audio || !state.musicAvailable || state.musicMutedByUser || !state.musicStarted) return;
    const p = audio.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {});
    }
  }

  // =========================================================================
  // YOUTUBE PARSER & IFRAME API HELPER
  // =========================================================================

  function extractYouTubeId(rawUrl) {
    const trimmed = rawUrl.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

    try {
      const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
      const parsed = new URL(normalized);
      const host = parsed.hostname.replace(/^www\.|^m\./i, "").toLowerCase();

      if (host === "youtu.be") {
        const id = parsed.pathname.split("/").filter(Boolean)[0] || "";
        if (/^[a-zA-Z0-9_-]{11}$/.test(id)) return id;
      }

      if (host === "youtube.com" || host === "youtube-nocookie.com") {
        const vParam = parsed.searchParams.get("v");
        if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;

        const segments = parsed.pathname.split("/").filter(Boolean);
        if (segments.length >= 2 && ["embed", "shorts", "live", "v"].includes(segments[0])) {
          if (/^[a-zA-Z0-9_-]{11}$/.test(segments[1])) return segments[1];
        }
      }
    } catch (_) {
      // Fallback regex below
    }

    const match = trimmed.match(
      /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|v\/|shorts\/|live\/|watch\?(?:.*&)?v=))([a-zA-Z0-9_-]{11})/i
    );
    return match ? match[1] : null;
  }

  function loadYouTubeIframeApi() {
    if (window.YT && window.YT.Player) {
      return Promise.resolve(window.YT);
    }
    if (state.ytApiPromise) return state.ytApiPromise;

    state.ytApiPromise = new Promise((resolve) => {
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevReady === "function") prevReady();
        resolve(window.YT);
      };
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      tag.onerror = () => resolve(null);
      document.head.appendChild(tag);

      window.setTimeout(() => resolve(window.YT && window.YT.Player ? window.YT : null), 3500);
    });
    return state.ytApiPromise;
  }

  // =========================================================================
  // STATUS HINT & PROGRESS TEXT (NO KEEPSAKE ROW)
  // =========================================================================

  function updateStatusHint() {
    const bottomTextEl = document.getElementById("opening-bottom-text");
    const nextBtnTextEl = document.getElementById("next-item-btn-text");
    const itemsCfg = config.items || {};

    const openedCount = state.opened.filter(Boolean).length;
    const nextIdx = state.opened.indexOf(false);

    if (bottomTextEl) {
      if (state.envelopeStage === "ribbon") {
        bottomTextEl.textContent = formatText(
          (config.opening && config.opening.ribbonHint) || "Untie the ribbon ♡ (drag or tap)"
        );
      } else if (state.envelopeStage === "flap") {
        bottomTextEl.textContent = formatText(
          (config.opening && config.opening.flapHint) || "Open the envelope ♡ (drag up or tap)"
        );
      } else if (nextIdx !== -1) {
        const nextTitle = (itemsCfg[ITEM_KEYS[nextIdx]] && itemsCfg[ITEM_KEYS[nextIdx]].keepsakeTitle) || "next surprise";
        bottomTextEl.textContent =
          openedCount === 0
            ? formatText((config.opening && config.opening.pullHint) || "Pull the top paper out ♡ (drag up or tap)")
            : `Pull out: ${nextTitle} ♡ (${openedCount} of 5 opened)`;
      } else {
        bottomTextEl.textContent = formatText(
          (config.opening && config.opening.doneHint) || "All 5 surprises opened! ♡"
        );
      }
    }

    if (nextBtnTextEl) {
      nextBtnTextEl.textContent =
        nextIdx !== -1
          ? formatText((config.opening && config.opening.fallbackNextText) || "Next ♡")
          : "Open Again ♡";
    }
  }

  // =========================================================================
  // RENDERERS FOR THE 5 GIFT ITEMS
  // =========================================================================

  function renderNoteItem(container) {
    const cfg = (config.items && config.items.note) || {};
    const kitty = getKitty();
    const card = document.createElement("div");
    card.className = "note-card";

    const inner = document.createElement("div");
    inner.className = "note-inner";

    const waveImg = document.createElement("img");
    waveImg.className = "hk-sticker hk-note-wave is-hidden";
    waveImg.alt = "";
    attachOptionalSticker(waveImg, kitty.wave);
    inner.appendChild(waveImg);

    inner.appendChild(createSvgUse("icon-bow", "note-bow"));

    const h = document.createElement("h2");
    h.id = "modal-item-title";
    h.className = "note-headline";
    h.textContent = formatText(cfg.headline || "Open me slowly, baby ♡");

    const body = document.createElement("p");
    body.className = "note-body";
    body.textContent = formatText(cfg.body || "");

    const footer = document.createElement("p");
    footer.className = "note-footer";
    footer.textContent = formatText(cfg.footerHint || "");

    inner.appendChild(h);
    inner.appendChild(body);
    inner.appendChild(footer);
    card.appendChild(inner);
    container.appendChild(card);
  }

  function createMiniKittyDivider(miniPath) {
    const row = document.createElement("div");
    row.className = "letter-mini-divider";
    row.setAttribute("aria-hidden", "true");
    row.appendChild(document.createElement("span"));
    const img = document.createElement("img");
    img.className = "hk-sticker hk-letter-mini is-hidden";
    img.alt = "";
    attachOptionalSticker(img, miniPath);
    row.appendChild(img);
    row.appendChild(document.createElement("span"));
    return row;
  }

  function appendInlineFormatted(el, text) {
    const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
    let lastIdx = 0;
    let match = tokenRegex.exec(text);

    while (match) {
      if (match.index > lastIdx) {
        el.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
      }
      const token = match[0];
      if (token.startsWith("**") && token.endsWith("**")) {
        const strong = document.createElement("strong");
        strong.textContent = token.slice(2, -2);
        el.appendChild(strong);
      } else if (token.startsWith("*") && token.endsWith("*")) {
        const em = document.createElement("em");
        em.textContent = token.slice(1, -1);
        el.appendChild(em);
      }
      lastIdx = tokenRegex.lastIndex;
      match = tokenRegex.exec(text);
    }

    if (lastIdx < text.length) {
      el.appendChild(document.createTextNode(text.slice(lastIdx)));
    }
  }

  function appendLetterPanelParagraphs(panelEl, rawText) {
    const formatted = formatText(Array.isArray(rawText) ? rawText.join("\n\n") : rawText || "");
    const chunks = formatted.split(/\r?\n\s*\r?\n/);
    chunks.forEach((chunk) => {
      const trimmed = chunk.trim();
      if (!trimmed) return;
      const p = document.createElement("p");
      appendInlineFormatted(p, trimmed);
      panelEl.appendChild(p);
    });
  }

  function renderLetterItem(container) {
    const cfg = (config.items && config.items.letter) || {};
    const kitty = getKitty();

    const title = document.createElement("h2");
    title.id = "modal-item-title";
    title.className = "sr-only";
    title.textContent = cfg.keepsakeTitle || "Love Letter";
    container.appendChild(title);

    const wrap = document.createElement("div");
    wrap.className = "letter-stationery";
    if (kitty.bow && kitty.bow.trim()) {
      wrap.style.setProperty("--kitty-bow-pattern", `url("${kitty.bow.trim()}")`);
    }

    const sheet = document.createElement("article");
    sheet.className = "letter-sheet";

    const tlSticker = document.createElement("img");
    tlSticker.className = "hk-sticker hk-letter-corner-tl is-hidden";
    tlSticker.alt = "";
    attachOptionalSticker(tlSticker, kitty.corner);

    const brSticker = document.createElement("img");
    brSticker.className = "hk-sticker hk-letter-corner-br is-hidden";
    brSticker.alt = "";
    attachOptionalSticker(brSticker, kitty.corner);

    const topMeta = document.createElement("div");
    topMeta.className = "letter-top-meta";
    const dateBadge = document.createElement("span");
    dateBadge.className = "letter-date-badge";
    dateBadge.textContent = formatText(cfg.dateLabel || config.anniversaryDate || "December 12, 2026");
    topMeta.appendChild(dateBadge);

    const panelsWrap = document.createElement("div");
    panelsWrap.className = "letter-panels";

    // Panel 1
    const p1 = document.createElement("div");
    p1.className = "letter-panel";
    const greet = document.createElement("p");
    greet.className = "letter-panel-greeting";
    appendInlineFormatted(greet, formatText(cfg.greeting || "To my Baby Kendra,"));
    p1.appendChild(greet);
    appendLetterPanelParagraphs(p1, cfg.panel1);

    // Panel 2 (folded initially)
    const p2 = document.createElement("div");
    p2.className = "letter-panel is-folded";
    p2.appendChild(createMiniKittyDivider(kitty.mini));
    appendLetterPanelParagraphs(p2, cfg.panel2);

    // Panel 3 (folded initially) with kitty-hug beside the closing line
    const p3 = document.createElement("div");
    p3.className = "letter-panel is-folded";
    p3.appendChild(createMiniKittyDivider(kitty.mini));
    appendLetterPanelParagraphs(p3, cfg.panel3);

    const closingRow = document.createElement("div");
    closingRow.className = "letter-closing-row";

    const hugSticker = document.createElement("img");
    hugSticker.className = "hk-sticker hk-letter-hug is-hidden";
    hugSticker.alt = "";
    attachOptionalSticker(hugSticker, kitty.hug);

    const closingTextWrap = document.createElement("div");
    closingTextWrap.className = "letter-closing-text";
    const closing = document.createElement("p");
    appendInlineFormatted(closing, formatText(cfg.closing || ""));
    const sig = document.createElement("p");
    sig.className = "letter-panel-signature";
    appendInlineFormatted(sig, formatText(cfg.signature || ""));
    closingTextWrap.appendChild(closing);
    closingTextWrap.appendChild(sig);

    closingRow.appendChild(hugSticker);
    closingRow.appendChild(closingTextWrap);

    p3.appendChild(closingRow);

    panelsWrap.appendChild(p1);
    panelsWrap.appendChild(p2);
    panelsWrap.appendChild(p3);

    const unfoldWrap = document.createElement("div");
    unfoldWrap.className = "unfold-btn-wrap";
    const unfoldBtn = document.createElement("button");
    unfoldBtn.type = "button";
    unfoldBtn.className = "unfold-letter-btn";
    unfoldBtn.textContent = "Unfold Next Fold ♡";

    let unfoldStep = 0;
    unfoldBtn.addEventListener("click", () => {
      unfoldStep += 1;
      if (unfoldStep === 1) {
        p2.classList.remove("is-folded");
        unfoldBtn.textContent = "Unfold Final Fold ♡";
        window.requestAnimationFrame(() => {
          p2.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      } else {
        p3.classList.remove("is-folded");
        unfoldWrap.classList.add("is-hidden");
        window.requestAnimationFrame(() => {
          p3.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }
    });

    unfoldWrap.appendChild(unfoldBtn);

    sheet.appendChild(tlSticker);
    sheet.appendChild(brSticker);
    sheet.appendChild(topMeta);
    sheet.appendChild(panelsWrap);
    sheet.appendChild(unfoldWrap);
    wrap.appendChild(sheet);
    container.appendChild(wrap);
  }

  function renderDrawingItem(container) {
    const cfg = (config.items && config.items.drawing) || {};
    const drawingCfg = getDrawing();
    const kitty = getKitty();

    const title = document.createElement("h2");
    title.id = "modal-item-title";
    title.className = "item-section-title";
    title.textContent = formatText(cfg.title || "A Little Piece of My Heart, Drawn Just for You ♡");
    container.appendChild(title);

    const frameWrap = document.createElement("div");
    frameWrap.className = "drawing-frame-wrap";

    // Kitty peek on top of the frame
    const framePeek = document.createElement("img");
    framePeek.className = "hk-sticker hk-frame-peek is-hidden";
    framePeek.alt = "";
    attachOptionalSticker(framePeek, kitty.peek);
    frameWrap.appendChild(framePeek);

    // Bows on all four frame corners
    const cornerBows = [
      ["hk-frame-bow-tl", kitty.bowPink || kitty.bow],
      ["hk-frame-bow-tr", kitty.bowRed || kitty.bow],
      ["hk-frame-bow-bl", kitty.bowRed || kitty.bow],
      ["hk-frame-bow-br", kitty.bowPink || kitty.bow]
    ];
    cornerBows.forEach(([cls, src]) => {
      const bow = document.createElement("img");
      bow.className = `hk-sticker ${cls} is-hidden`;
      bow.alt = "";
      attachOptionalSticker(bow, src);
      frameWrap.appendChild(bow);
    });

    // Mini Kitty stickers on the sides
    const miniLeft = document.createElement("img");
    miniLeft.className = "hk-sticker hk-frame-mini-left is-hidden";
    miniLeft.alt = "";
    attachOptionalSticker(miniLeft, kitty.mini);
    frameWrap.appendChild(miniLeft);

    const miniRight = document.createElement("img");
    miniRight.className = "hk-sticker hk-frame-mini-right is-hidden";
    miniRight.alt = "";
    attachOptionalSticker(miniRight, kitty.mini);
    frameWrap.appendChild(miniRight);

    const mat = document.createElement("div");
    mat.className = "drawing-mat";

    const imgBtn = document.createElement("button");
    imgBtn.type = "button";
    imgBtn.className = "drawing-image-btn";
    imgBtn.setAttribute("aria-label", "Enlarge drawing");

    const img = document.createElement("img");
    img.className = "drawing-actual-img";
    img.alt = formatText(drawingCfg.alt || "A drawing made just for you");

    const zoomLabel = document.createElement("span");
    zoomLabel.className = "drawing-zoom-label";
    zoomLabel.textContent = formatText(cfg.zoomHint || "Tap drawing to enlarge ♡");

    imgBtn.appendChild(img);
    imgBtn.appendChild(zoomLabel);

    const placeholder = document.createElement("div");
    placeholder.className = "drawing-placeholder-box is-hidden";
    placeholder.appendChild(createSvgUse("icon-heart", "coming-soon-heart-svg"));
    const phTitle = document.createElement("h3");
    phTitle.textContent = formatText(cfg.placeholderTitle || "Drawing Coming Right Here ♡");
    const phText = document.createElement("p");
    phText.textContent = formatText(
      cfg.placeholderText || "Save your drawing as my-art/drawing.png (or change DRAWING.file in config.js)."
    );
    placeholder.appendChild(phTitle);
    placeholder.appendChild(phText);

    const drawingPath = typeof drawingCfg.file === "string" ? drawingCfg.file.trim() : "";
    if (!drawingPath) {
      imgBtn.classList.add("is-hidden");
      placeholder.classList.remove("is-hidden");
    } else {
      img.addEventListener("load", () => {
        if (img.naturalWidth > 0) {
          img.classList.add("is-revealed");
          imgBtn.classList.remove("is-hidden");
          placeholder.classList.add("is-hidden");
        }
      });
      img.addEventListener("error", () => {
        imgBtn.classList.add("is-hidden");
        placeholder.classList.remove("is-hidden");
      });
      img.src = drawingPath;
    }

    imgBtn.addEventListener("click", () => {
      openDrawingLightbox(img.currentSrc || img.src, img.alt, formatText(cfg.caption || ""));
    });

    // Slide-off thin paper sleeve
    const sleeve = document.createElement("div");
    sleeve.className = "drawing-sleeve";
    sleeve.setAttribute("role", "button");
    sleeve.tabIndex = 0;
    sleeve.setAttribute("aria-label", "Slide paper sleeve off drawing");
    sleeve.appendChild(createSvgUse("icon-bow", "sleeve-bow"));

    const sleeveTitle = document.createElement("p");
    sleeveTitle.className = "sleeve-title";
    sleeveTitle.textContent = formatText(cfg.sleeveTitle || "A Drawing Just For You ♡");

    const sleevePill = document.createElement("span");
    sleevePill.className = "sleeve-action-pill";
    sleevePill.textContent = formatText(cfg.sleeveActionText || "Slide sleeve off ♡");

    sleeve.appendChild(sleeveTitle);
    sleeve.appendChild(sleevePill);

    let startX = 0;
    let startY = 0;
    let deltaX = 0;
    let deltaY = 0;
    let dragging = false;

    function removeSleeve() {
      sleeve.classList.remove("is-dragging");
      sleeve.style.transform = "";
      sleeve.classList.add("is-removed");
    }

    sleeve.addEventListener("pointerdown", (e) => {
      if (sleeve.classList.contains("is-removed")) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      deltaX = 0;
      deltaY = 0;
      sleeve.classList.add("is-dragging");
      try {
        sleeve.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    sleeve.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      deltaX = e.clientX - startX;
      deltaY = Math.min(0, e.clientY - startY);
      sleeve.style.transform = `translate3d(${(deltaX * 0.55).toFixed(1)}px, ${(deltaY * 0.78).toFixed(1)}px, 0)`;
    });

    sleeve.addEventListener("pointerup", () => {
      if (!dragging) return;
      dragging = false;
      sleeve.classList.remove("is-dragging");
      const dist = Math.hypot(deltaX, deltaY);
      const threshold = Math.min(95, Math.max(40, sleeve.offsetHeight * 0.25));
      if (dist < 8 || dist >= threshold) {
        removeSleeve();
      } else {
        sleeve.style.transform = "";
      }
    });

    sleeve.addEventListener("pointercancel", () => {
      dragging = false;
      sleeve.classList.remove("is-dragging");
      sleeve.style.transform = "";
    });

    sleeve.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        removeSleeve();
      }
    });

    mat.appendChild(imgBtn);
    mat.appendChild(placeholder);
    mat.appendChild(sleeve);
    frameWrap.appendChild(mat);
    container.appendChild(frameWrap);

    const caption = document.createElement("p");
    caption.className = "item-caption-card";
    caption.textContent = formatText(cfg.caption || "");
    container.appendChild(caption);
  }

  function renderPostcardItem(container) {
    const cfg = (config.items && config.items.postcard) || {};
    const kitty = getKitty();

    const titleRow = document.createElement("div");
    titleRow.className = "video-title-row";

    const titleFace = document.createElement("img");
    titleFace.className = "hk-sticker hk-video-title-face is-hidden";
    titleFace.alt = "";
    attachOptionalSticker(titleFace, kitty.face);

    const title = document.createElement("h2");
    title.id = "modal-item-title";
    title.className = "item-section-title";
    title.textContent = formatText(cfg.title || "Behind This Little Masterpiece 🎀");

    titleRow.appendChild(titleFace);
    titleRow.appendChild(title);
    container.appendChild(titleRow);

    const subtitle = document.createElement("p");
    subtitle.className = "item-section-subtitle";
    subtitle.textContent = formatText(cfg.subtitle || "Here's a little video of how I made this drawing for you.");
    container.appendChild(subtitle);

    // Responsive video player frame (opens directly when postcard is pulled)
    const videoFrame = document.createElement("div");
    videoFrame.className = "video-player-frame";

    const vBowTop = document.createElement("img");
    vBowTop.className = "hk-sticker hk-video-bow-top is-hidden";
    vBowTop.alt = "";
    attachOptionalSticker(vBowTop, kitty.bow);
    videoFrame.appendChild(vBowTop);

    const vBowLeft = document.createElement("img");
    vBowLeft.className = "hk-sticker hk-video-bow-tl is-hidden";
    vBowLeft.alt = "";
    attachOptionalSticker(vBowLeft, kitty.bowPink || kitty.bow);
    videoFrame.appendChild(vBowLeft);

    const vBowRight = document.createElement("img");
    vBowRight.className = "hk-sticker hk-video-bow-tr is-hidden";
    vBowRight.alt = "";
    attachOptionalSticker(vBowRight, kitty.bowRed || kitty.bow);
    videoFrame.appendChild(vBowRight);

    const stage = document.createElement("div");
    stage.className = "video-stage";
    videoFrame.appendChild(stage);

    function renderVideoComingSoon() {
      stage.innerHTML = "";
      const soon = document.createElement("div");
      soon.className = "video-coming-soon";
      soon.appendChild(createSvgUse("icon-bow", "note-bow"));
      const h3 = document.createElement("h3");
      h3.textContent = formatText(cfg.comingSoonTitle || "Video coming soon ♡");
      const p = document.createElement("p");
      p.textContent = formatText(cfg.comingSoonText || "");
      soon.appendChild(h3);
      soon.appendChild(p);
      stage.appendChild(soon);
    }

    function mountVideoStage() {
      stage.innerHTML = "";
      const videoCfg = getVideo();
      const rawYoutube = typeof videoCfg.youtube === "string" ? videoCfg.youtube.trim() : "";
      const rawFile = typeof videoCfg.file === "string" ? videoCfg.file.trim() : "";
      const rawPoster = typeof videoCfg.poster === "string" ? videoCfg.poster.trim() : "";

      // Priority 1: YouTube link (any format)
      const ytId = rawYoutube ? extractYouTubeId(rawYoutube) : null;
      if (ytId) {
        const overlay = document.createElement("button");
        overlay.type = "button";
        overlay.className = "video-play-overlay";
        overlay.style.backgroundImage = `url("https://i.ytimg.com/vi/${ytId}/hqdefault.jpg")`;
        overlay.setAttribute("aria-label", "Play speedpaint video");

        const circle = document.createElement("span");
        circle.className = "video-play-circle";
        const tri = document.createElement("span");
        tri.className = "video-play-triangle";
        circle.appendChild(tri);

        const pill = document.createElement("span");
        pill.className = "video-play-pill";
        pill.textContent = "Play Speedpaint ♡";

        overlay.appendChild(circle);
        overlay.appendChild(pill);
        stage.appendChild(overlay);

        overlay.addEventListener("click", async () => {
          pauseMusicForVideo();
          stage.innerHTML = "";
          const host = document.createElement("div");
          host.id = "yt-player-host";
          stage.appendChild(host);

          const YT = await loadYouTubeIframeApi();
          if (YT && YT.Player) {
            state.ytPlayer = new YT.Player("yt-player-host", {
              videoId: ytId,
              playerVars: { autoplay: 1, rel: 0, enablejsapi: 1 },
              events: {
                onStateChange: (event) => {
                  if (event.data === YT.PlayerState.PLAYING) {
                    pauseMusicForVideo();
                  } else if (
                    event.data === YT.PlayerState.PAUSED ||
                    event.data === YT.PlayerState.ENDED
                  ) {
                    resumeMusicAfterVideo();
                  }
                }
              }
            });
          } else {
            const iframe = document.createElement("iframe");
            iframe.src = `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0&enablejsapi=1`;
            iframe.title = formatText(cfg.title || "Behind This Little Masterpiece");
            iframe.allow =
              "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
            iframe.allowFullscreen = true;
            stage.innerHTML = "";
            stage.appendChild(iframe);
          }
        });
        return;
      }

      // Priority 2: Local MP4 file (using <video> element error event — no blocked fetch on file://)
      if (rawFile) {
        const video = document.createElement("video");
        video.controls = true;
        video.playsInline = true;
        video.preload = "metadata";
        if (rawPoster) {
          video.poster = rawPoster;
        }
        video.src = rawFile;

        const overlay = document.createElement("button");
        overlay.type = "button";
        overlay.className = "video-play-overlay";
        if (rawPoster) {
          overlay.style.backgroundImage = `url("${rawPoster}")`;
        }
        overlay.setAttribute("aria-label", "Play speedpaint video");

        const circle = document.createElement("span");
        circle.className = "video-play-circle";
        const tri = document.createElement("span");
        tri.className = "video-play-triangle";
        circle.appendChild(tri);

        const pill = document.createElement("span");
        pill.className = "video-play-pill";
        pill.textContent = "Play Speedpaint ♡";

        overlay.appendChild(circle);
        overlay.appendChild(pill);

        overlay.addEventListener("click", () => {
          overlay.remove();
          pauseMusicForVideo();
          const p = video.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        });

        video.addEventListener("play", () => {
          if (overlay.parentNode) overlay.remove();
          pauseMusicForVideo();
        });
        video.addEventListener("pause", resumeMusicAfterVideo);
        video.addEventListener("ended", resumeMusicAfterVideo);
        video.addEventListener("error", () => {
          renderVideoComingSoon();
          resumeMusicAfterVideo();
        });

        stage.appendChild(video);
        stage.appendChild(overlay);
        return;
      }

      // Priority 3: Coming soon placeholder
      renderVideoComingSoon();
    }

    mountVideoStage();
    container.appendChild(videoFrame);

    const caption = document.createElement("p");
    caption.className = "item-caption-card";
    caption.textContent = formatText(cfg.caption || "");
    container.appendChild(caption);
  }

  function renderHeartCardItem(container) {
    const cfg = (config.items && config.items.heartCard) || {};
    const kitty = getKitty();

    const title = document.createElement("h2");
    title.id = "modal-item-title";
    title.className = "sr-only";
    title.textContent = cfg.keepsakeTitle || "Heart Card";
    container.appendChild(title);

    const card = document.createElement("div");
    card.className = "heart-final-card";

    const endingSticker = document.createElement("img");
    endingSticker.className = "hk-sticker hk-ending-sticker is-hidden";
    endingSticker.alt = "";
    attachOptionalSticker(endingSticker, kitty.heart);
    card.appendChild(endingSticker);

    card.appendChild(createSvgUse("icon-heart", "pulsing-heart-svg"));

    const parasWrap = document.createElement("div");
    parasWrap.className = "heart-card-paragraphs";
    const lines = Array.isArray(cfg.paragraphs) ? cfg.paragraphs : [];
    lines.forEach((line) => {
      const p = document.createElement("p");
      p.textContent = formatText(line);
      parasWrap.appendChild(p);
    });
    card.appendChild(parasWrap);

    const hugBtn = document.createElement("button");
    hugBtn.type = "button";
    hugBtn.className = "hug-btn";
    hugBtn.textContent = formatText(cfg.hugButtonText || "One More Hug? ♡");

    const responseBox = document.createElement("div");
    responseBox.className = "hug-response-box is-hidden";
    responseBox.setAttribute("aria-live", "polite");

    const hugResponseKitty = document.createElement("img");
    hugResponseKitty.className = "hk-sticker hk-hug-burst-kitty is-hidden";
    hugResponseKitty.alt = "";
    attachOptionalSticker(hugResponseKitty, kitty.hug);

    const hugResponseMsg = document.createElement("span");

    responseBox.appendChild(hugResponseKitty);
    responseBox.appendChild(hugResponseMsg);

    let hugs = 0;
    hugBtn.addEventListener("click", () => {
      hugs += 1;
      const rect = hugBtn.getBoundingClientRect();
      spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 26);
      responseBox.classList.remove("is-hidden");
      const msg = formatText(cfg.hugResponseText || "");
      hugResponseMsg.textContent = hugs > 1 ? `${msg} (Hugs sent: ${hugs} ♡)` : msg;
    });

    card.appendChild(hugBtn);
    card.appendChild(responseBox);

    // Bottom kitty-hug & kitty-sleep decorations on final card
    const bottomKitties = document.createElement("div");
    bottomKitties.className = "ending-bottom-kitties";
    bottomKitties.setAttribute("aria-hidden", "true");

    const bottomHug = document.createElement("img");
    bottomHug.className = "hk-sticker hk-ending-hug is-hidden";
    bottomHug.alt = "";
    attachOptionalSticker(bottomHug, kitty.hug);

    const bottomSleep = document.createElement("img");
    bottomSleep.className = "hk-sticker hk-ending-sleep is-hidden";
    bottomSleep.alt = "";
    attachOptionalSticker(bottomSleep, kitty.sleep);

    bottomKitties.appendChild(bottomHug);
    bottomKitties.appendChild(bottomSleep);
    card.appendChild(bottomKitties);

    container.appendChild(card);
  }

  // =========================================================================
  // ITEM MODAL & DRAWING LIGHTBOX CONTROLLERS
  // =========================================================================

  function openItemModal(index) {
    const modal = document.getElementById("item-modal");
    const body = document.getElementById("item-modal-body");
    if (!modal || !body) return;

    state.activeItemIndex = index;
    body.innerHTML = "";

    const key = ITEM_KEYS[index];
    modal.classList.toggle("is-postcard-flip", key === "postcard");
    if (key === "note") renderNoteItem(body);
    else if (key === "letter") renderLetterItem(body);
    else if (key === "drawing") renderDrawingItem(body);
    else if (key === "postcard") renderPostcardItem(body);
    else if (key === "heartCard") renderHeartCardItem(body);

    modal.classList.remove("is-hidden");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    window.requestAnimationFrame(() => modal.classList.add("is-open"));
    body.scrollTop = 0;
  }

  function closeItemModal() {
    const modal = document.getElementById("item-modal");
    const body = document.getElementById("item-modal-body");
    if (!modal || modal.classList.contains("is-hidden")) return;

    if (state.activeItemIndex >= 0 && state.activeItemIndex < 5) {
      state.opened[state.activeItemIndex] = true;
    }

    if (body) {
      body.querySelectorAll("video").forEach((v) => {
        try {
          v.pause();
        } catch (_) {}
      });
    }

    if (state.ytPlayer && typeof state.ytPlayer.destroy === "function") {
      try {
        state.ytPlayer.destroy();
      } catch (_) {}
      state.ytPlayer = null;
    }
    resumeMusicAfterVideo();

    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";

    window.setTimeout(() => {
      modal.classList.add("is-hidden");
      modal.classList.remove("is-postcard-flip");
      if (body) body.innerHTML = "";
      state.activeItemIndex = -1;
      state.isTransitioning = false;
      updateStatusHint();
      updateEnvelopePaperStack();
    }, 240);
  }

  function openDrawingLightbox(src, alt, caption) {
    const lb = document.getElementById("drawing-lightbox");
    const img = document.getElementById("lightbox-img");
    const cap = document.getElementById("lightbox-caption");
    const closeBtn = document.getElementById("lightbox-close-btn");
    if (!lb || !img) return;

    img.src = src;
    img.alt = alt;
    if (cap) cap.textContent = caption;

    lb.classList.remove("is-hidden");
    lb.setAttribute("aria-hidden", "false");
    window.requestAnimationFrame(() => lb.classList.add("is-open"));
    if (closeBtn) closeBtn.focus();
  }

  function closeDrawingLightbox() {
    const lb = document.getElementById("drawing-lightbox");
    if (!lb || lb.classList.contains("is-hidden")) return;

    lb.classList.remove("is-open");
    lb.setAttribute("aria-hidden", "true");
    window.setTimeout(() => lb.classList.add("is-hidden"), 220);
  }

  function openNextSequentialItem() {
    if (state.isTransitioning) return;
    let nextIdx = state.opened.indexOf(false);
    if (nextIdx === -1) {
      state.opened = [false, false, false, false, false];
      updateEnvelopePaperStack();
      updateStatusHint();
      nextIdx = 0;
    }
    openItemModal(nextIdx);
  }

  // =========================================================================
  // PHASE 2: LAYERED INTERACTIVE ENVELOPE (RIBBON -> FLAP -> PULLABLE PAPERS)
  // =========================================================================

  function buildPostmarkSvg(postmarkText) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "postcard-postmark");
    svg.setAttribute("viewBox", "0 0 110 110");
    svg.setAttribute("aria-hidden", "true");

    const outer = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    outer.setAttribute("cx", "55");
    outer.setAttribute("cy", "55");
    outer.setAttribute("r", "42");
    outer.setAttribute("fill", "none");
    outer.setAttribute("stroke", "#d94b82");
    outer.setAttribute("stroke-width", "2.4");
    outer.setAttribute("stroke-dasharray", "6 3");

    const inner = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    inner.setAttribute("cx", "55");
    inner.setAttribute("cy", "55");
    inner.setAttribute("r", "31");
    inner.setAttribute("fill", "none");
    inner.setAttribute("stroke", "#d94b82");
    inner.setAttribute("stroke-width", "1.6");

    const wave1 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    wave1.setAttribute("d", "M 4 38 Q 14 31, 24 38 T 44 38");
    wave1.setAttribute("fill", "none");
    wave1.setAttribute("stroke", "#d94b82");
    wave1.setAttribute("stroke-width", "2");
    wave1.setAttribute("stroke-linecap", "round");

    const wave2 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    wave2.setAttribute("d", "M 4 54 Q 14 47, 24 54 T 44 54");
    wave2.setAttribute("fill", "none");
    wave2.setAttribute("stroke", "#d94b82");
    wave2.setAttribute("stroke-width", "2");
    wave2.setAttribute("stroke-linecap", "round");

    const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
    label.setAttribute("x", "55");
    label.setAttribute("y", "58");
    label.setAttribute("text-anchor", "middle");
    label.setAttribute("fill", "#d94b82");
    label.setAttribute("font-size", "9.2");
    label.setAttribute("font-weight", "700");
    label.setAttribute("font-family", "Fredoka, Quicksand, sans-serif");
    label.textContent = postmarkText;

    svg.appendChild(outer);
    svg.appendChild(inner);
    svg.appendChild(wave1);
    svg.appendChild(wave2);
    svg.appendChild(label);
    return svg;
  }

  function buildEnvelopePapers() {
    const well = document.getElementById("env-papers-well");
    const itemsCfg = config.items || {};
    const kitty = getKitty();
    if (!well) return;

    well.innerHTML = "";
    ITEM_KEYS.forEach((key, idx) => {
      const cfg = itemsCfg[key] || {};
      const paper = document.createElement("div");
      paper.className = key === "postcard" ? "env-paper env-paper-postcard" : "env-paper";
      paper.dataset.paperIndex = String(idx);
      paper.style.zIndex = String(10 - idx);
      paper.tabIndex = -1;
      paper.setAttribute("aria-hidden", "true");

      if (key === "postcard" && kitty.mini && kitty.mini.trim()) {
        paper.style.setProperty("--postcard-mini-pattern", `url("${kitty.mini.trim()}")`);
      }

      const shadow = document.createElement("div");
      shadow.className = "env-paper-shadow";
      paper.appendChild(shadow);

      const header = document.createElement("div");
      header.className = "env-paper-header";

      const kind = document.createElement("span");
      kind.className = "env-paper-kind";
      kind.textContent = `${ITEM_ICONS[idx]} ${cfg.label || cfg.paperTabLabel || cfg.keepsakeTitle || key}`;

      const pullTab = document.createElement("span");
      pullTab.className = "paper-pull-tab";
      pullTab.textContent = "Pull me ♡";

      header.appendChild(kind);
      header.appendChild(pullTab);
      paper.appendChild(header);

      if (key === "postcard") {
        // 3 small kitty-bow decorations tucked away from text & play button
        [
          ["hk-postcard-bow-1", kitty.bow],
          ["hk-postcard-bow-2", kitty.bowPink || kitty.bow],
          ["hk-postcard-bow-3", kitty.bow]
        ].forEach(([cls, src]) => {
          const b = document.createElement("img");
          b.className = `hk-sticker ${cls} is-hidden`;
          b.alt = "";
          attachOptionalSticker(b, src);
          paper.appendChild(b);
        });

        const face = document.createElement("div");
        face.className = "postcard-face";
        face.setAttribute("aria-hidden", "true");

        const left = document.createElement("div");
        left.className = "postcard-left";

        const heartPlay = document.createElement("div");
        heartPlay.className = "postcard-heart-play";
        heartPlay.appendChild(createSvgUse("icon-heart", "postcard-heart-svg"));
        const tri = document.createElement("span");
        tri.className = "postcard-play-tri";
        heartPlay.appendChild(tri);

        const playLine = document.createElement("p");
        playLine.className = "postcard-play-line";
        playLine.textContent = formatText(cfg.playLine || "Press play, baby ♡");

        left.appendChild(heartPlay);
        left.appendChild(playLine);

        const right = document.createElement("div");
        right.className = "postcard-right";

        const stampArea = document.createElement("div");
        stampArea.className = "postcard-stamp-area";

        const stamp = document.createElement("div");
        stamp.className = "postcard-stamp";
        const stampImg = document.createElement("img");
        stampImg.className = "hk-sticker hk-postcard-stamp-img is-hidden";
        stampImg.alt = "";
        attachOptionalSticker(stampImg, kitty.sticker);
        stamp.appendChild(stampImg);

        stampArea.appendChild(stamp);
        stampArea.appendChild(buildPostmarkSvg(formatText(cfg.postmarkText || "DEC 12, 2026")));

        const addrLines = document.createElement("div");
        addrLines.className = "postcard-address-lines";
        addrLines.appendChild(document.createElement("span"));
        addrLines.appendChild(document.createElement("span"));
        addrLines.appendChild(document.createElement("span"));

        right.appendChild(stampArea);
        right.appendChild(addrLines);

        face.appendChild(left);
        face.appendChild(right);
        paper.appendChild(face);
      } else {
        const lines = document.createElement("div");
        lines.className = "env-paper-preview-lines";
        lines.appendChild(document.createElement("span"));
        lines.appendChild(document.createElement("span"));
        lines.appendChild(document.createElement("span"));
        paper.appendChild(lines);
      }

      attachPaperPullBehavior(paper, shadow, idx);
      well.appendChild(paper);
    });
  }

  function updateEnvelopePaperStack() {
    const papers = document.querySelectorAll("#env-papers-well .env-paper");
    const topIdx = state.opened.indexOf(false);

    papers.forEach((paper) => {
      const idx = Number(paper.dataset.paperIndex);
      const shadow = paper.querySelector(".env-paper-shadow");

      paper.classList.remove("is-active", "is-peeking", "is-dragging", "is-auto-pulling", "is-pulled-out", "is-collected");
      paper.style.transform = "";
      paper.style.opacity = "";
      if (shadow) {
        shadow.style.opacity = "";
        shadow.style.transform = "";
      }

      if (state.opened[idx]) {
        paper.classList.add("is-collected");
        paper.tabIndex = -1;
        paper.setAttribute("aria-hidden", "true");
        return;
      }

      if (state.envelopeStage !== "papers") {
        paper.tabIndex = -1;
        paper.setAttribute("aria-hidden", "true");
        return;
      }

      if (idx === topIdx) {
        paper.classList.add("is-active");
        paper.setAttribute("role", "button");
        paper.tabIndex = 0;
        paper.setAttribute("aria-hidden", "false");
        const label = (config.items && config.items[ITEM_KEYS[idx]] && config.items[ITEM_KEYS[idx]].keepsakeTitle) || "surprise";
        paper.setAttribute("aria-label", `Pull out ${label}`);
      } else if (idx === topIdx + 1) {
        paper.classList.add("is-peeking");
        paper.tabIndex = -1;
        paper.setAttribute("aria-hidden", "true");
      } else {
        paper.tabIndex = -1;
        paper.setAttribute("aria-hidden", "true");
      }
    });
  }

  function attachPaperPullBehavior(paper, shadow, idx) {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let pullY = 0;
    let maxDist = 0;

    function triggerBurstAtPaper() {
      const rect = paper.getBoundingClientRect();
      spawnBurst(rect.left + rect.width / 2, rect.top + 30, 18);
    }

    function autoPullAndOpen() {
      if (state.isTransitioning || !paper.classList.contains("is-active")) return;
      state.isTransitioning = true;
      const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const delay = reducedMotion ? 220 : 1450;

      if (shadow) {
        shadow.style.opacity = "0.85";
        shadow.style.transform = "scale(1.04)";
      }
      paper.classList.add("is-auto-pulling");

      window.setTimeout(() => {
        triggerBurstAtPaper();
        openItemModal(idx);
      }, delay);
    }

    function finishDragPullAndOpen() {
      if (state.isTransitioning || !paper.classList.contains("is-active")) return;
      state.isTransitioning = true;
      paper.style.transform = "";
      paper.classList.add("is-pulled-out");
      triggerBurstAtPaper();

      window.setTimeout(() => {
        openItemModal(idx);
      }, 360);
    }

    paper.addEventListener("pointerdown", (e) => {
      if (state.envelopeStage !== "papers" || state.isTransitioning || !paper.classList.contains("is-active")) {
        return;
      }
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      pullY = 0;
      maxDist = 0;
      paper.classList.add("is-dragging");
      try {
        paper.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    paper.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const rawDx = e.clientX - startX;
      const rawDy = e.clientY - startY;
      maxDist = Math.max(maxDist, Math.hypot(rawDx, rawDy));

      const paperH = paper.offsetHeight || 180;
      const baseActiveY = Math.round(paperH * 0.21);
      // Rubber-band resistance (0.72x upward movement, scaled to envelope size)
      pullY = Math.min(paperH * 0.12, rawDy * 0.72);
      const tilt = Math.max(-5, Math.min(5, rawDx * 0.03));
      paper.style.transform = `translate3d(0, ${(-baseActiveY + pullY).toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;

      if (shadow) {
        const upProgress = Math.min(1, Math.max(0, -pullY / (paperH * 0.75)));
        shadow.style.opacity = (0.15 + upProgress * 0.75).toFixed(2);
        shadow.style.transform = `scale(${(0.96 + upProgress * 0.08).toFixed(3)})`;
      }
    });

    paper.addEventListener("pointerup", () => {
      if (!dragging) return;
      dragging = false;
      paper.classList.remove("is-dragging");

      if (maxDist < 8) {
        paper.style.transform = "";
        autoPullAndOpen();
        return;
      }

      const threshold = paper.offsetHeight * 0.45;
      if (-pullY >= threshold) {
        finishDragPullAndOpen();
      } else {
        paper.style.transform = "";
        if (shadow) {
          shadow.style.opacity = "";
          shadow.style.transform = "";
        }
      }
    });

    paper.addEventListener("pointercancel", () => {
      dragging = false;
      paper.classList.remove("is-dragging");
      paper.style.transform = "";
      if (shadow) {
        shadow.style.opacity = "";
        shadow.style.transform = "";
      }
    });

    paper.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        autoPullAndOpen();
      }
    });
  }

  function initLayeredEnvelope() {
    const assembly = document.getElementById("envelope-assembly");
    const ribbon = document.getElementById("env-ribbon");
    const bowKnot = ribbon ? ribbon.querySelector(".ribbon-bow-knot") : null;
    const flap = document.getElementById("env-flap");
    const seal = document.getElementById("env-seal");

    buildEnvelopePapers();
    updateEnvelopePaperStack();

    if (!assembly || !ribbon || !flap) return;

    // Step A: Untie Ribbon (drag or click or Enter)
    function completeRibbonUntie() {
      if (state.envelopeStage !== "ribbon") return;
      state.envelopeStage = "flap";
      assembly.dataset.stage = "flap";
      assembly.classList.add("is-settled");

      if (bowKnot) bowKnot.style.transform = "";
      ribbon.classList.add("is-untied");
      ribbon.tabIndex = -1;
      ribbon.setAttribute("aria-hidden", "true");

      flap.tabIndex = 0;

      const rect = ribbon.getBoundingClientRect();
      spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 16);
      updateStatusHint();
    }

    let rDragging = false;
    let rStartX = 0;
    let rStartY = 0;
    let rDist = 0;

    ribbon.addEventListener("pointerdown", (e) => {
      if (state.envelopeStage !== "ribbon") return;
      rDragging = true;
      rStartX = e.clientX;
      rStartY = e.clientY;
      rDist = 0;
      try {
        ribbon.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    ribbon.addEventListener("pointermove", (e) => {
      if (!rDragging) return;
      rDist = Math.hypot(e.clientX - rStartX, e.clientY - rStartY);
      if (bowKnot) {
        const loosen = 1 + Math.min(0.22, rDist / Math.max(140, ribbon.offsetWidth * 0.35));
        bowKnot.style.transform = `translate3d(-50%, -50%, 0) scale(${loosen.toFixed(3)})`;
      }
    });

    ribbon.addEventListener("pointerup", () => {
      if (!rDragging) return;
      rDragging = false;
      const untieThreshold = Math.max(28, ribbon.offsetWidth * 0.08);
      if (rDist < 8 || rDist >= untieThreshold) {
        completeRibbonUntie();
      } else if (bowKnot) {
        bowKnot.style.transform = "";
      }
    });

    ribbon.addEventListener("pointercancel", () => {
      rDragging = false;
      if (bowKnot) bowKnot.style.transform = "";
    });

    ribbon.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        completeRibbonUntie();
      }
    });

    // Step B: Open Flap in 3D (drag upward or click or Enter)
    function completeFlapOpen() {
      if (state.envelopeStage !== "flap") return;
      state.envelopeStage = "papers";
      assembly.dataset.stage = "papers";

      if (seal) seal.classList.add("is-popped");
      flap.classList.remove("is-dragging");
      flap.style.transform = "rotateX(176deg)";
      flap.tabIndex = -1;
      flap.setAttribute("aria-hidden", "true");

      const rect = flap.getBoundingClientRect();
      spawnBurst(rect.left + rect.width / 2, rect.bottom, 14);

      window.setTimeout(() => {
        flap.classList.add("is-behind");
        updateEnvelopePaperStack();
        updateStatusHint();
      }, 360);
    }

    let fDragging = false;
    let fStartY = 0;
    let fProgress = 0;
    let fMaxDist = 0;

    flap.addEventListener("pointerdown", (e) => {
      if (state.envelopeStage !== "flap") return;
      fDragging = true;
      fStartY = e.clientY;
      fProgress = 0;
      fMaxDist = 0;
      flap.classList.add("is-dragging");
      try {
        flap.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    flap.addEventListener("pointermove", (e) => {
      if (!fDragging) return;
      const dy = e.clientY - fStartY;
      fMaxDist = Math.max(fMaxDist, Math.abs(dy));
      const flapSpan = Math.max(90, flap.offsetHeight * 0.85);
      fProgress = Math.min(1, Math.max(0, -dy / flapSpan));
      flap.style.transform = `rotateX(${(fProgress * 176).toFixed(1)}deg)`;
    });

    flap.addEventListener("pointerup", () => {
      if (!fDragging) return;
      fDragging = false;
      flap.classList.remove("is-dragging");
      if (fMaxDist < 8 || fProgress >= 0.45) {
        completeFlapOpen();
      } else {
        flap.style.transform = "";
      }
    });

    flap.addEventListener("pointercancel", () => {
      fDragging = false;
      flap.classList.remove("is-dragging");
      flap.style.transform = "";
    });

    flap.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        completeFlapOpen();
      }
    });
  }

  // =========================================================================
  // BOOTSTRAP
  // =========================================================================

  document.addEventListener("DOMContentLoaded", () => {
    const kitty = getKitty();

    if (config.siteTitle) {
      document.title = formatText(config.siteTitle);
    }
    const favicon = document.getElementById("site-favicon");
    if (favicon) {
      const favSrc = (config.faviconPath && config.faviconPath.trim()) || (kitty.face && kitty.face.trim()) || (kitty.bow && kitty.bow.trim());
      if (favSrc) {
        favicon.href = favSrc;
      }
    }

    // Background faint pattern of kitty-mini and bows between dots
    if (kitty.mini && kitty.mini.trim()) {
      document.body.style.setProperty("--bg-kitty-mini", `url("${kitty.mini.trim()}")`);
    }
    if (kitty.bow && kitty.bow.trim()) {
      document.body.style.setProperty("--bg-kitty-bow", `url("${kitty.bow.trim()}")`);
    }

    const topText = document.getElementById("opening-top-text");
    if (topText && config.opening && config.opening.topText) {
      topText.textContent = formatText(config.opening.topText);
    }

    // Opening screen Hello Kitty placements
    attachOptionalSticker(document.getElementById("hk-peeking-kitty"), kitty.peek || kitty.face);
    attachOptionalSticker(document.getElementById("hk-opening-wave"), kitty.wave);
    attachOptionalSticker(document.getElementById("hk-opening-letter"), kitty.letter);

    // Hello Kitty sticker seal on envelope flap
    const sealImg = document.getElementById("hk-envelope-seal");
    const sealFallback = document.querySelector(".seal-fallback-heart");
    attachOptionalSticker(sealImg, kitty.sticker, () => {
      if (sealFallback) sealFallback.classList.add("is-hidden");
    });

    // Bow on envelope ribbon
    const ribbonBowImg = document.getElementById("hk-ribbon-bow");
    const ribbonBowFallback = document.getElementById("ribbon-bow-fallback");
    attachOptionalSticker(ribbonBowImg, kitty.bow, () => {
      if (ribbonBowFallback) ribbonBowFallback.classList.add("is-hidden");
    });

    // Bow on floating music mute button
    const musicBowImg = document.getElementById("hk-music-bow");
    const musicBowFallback = document.getElementById("music-bow-fallback");
    attachOptionalSticker(musicBowImg, kitty.bow, () => {
      if (musicBowFallback) musicBowFallback.classList.add("is-hidden");
    });

    initAmbientParticles();
    initMusicManager();
    initLayeredEnvelope();
    updateStatusHint();

    const nextBtn = document.getElementById("next-item-btn");
    if (nextBtn) nextBtn.addEventListener("click", openNextSequentialItem);

    const modalClose = document.getElementById("item-modal-close");
    const modalKeep = document.getElementById("item-keep-btn");
    const modalBackdrop = document.getElementById("item-modal-backdrop");
    if (modalClose) modalClose.addEventListener("click", closeItemModal);
    if (modalKeep) modalKeep.addEventListener("click", closeItemModal);
    if (modalBackdrop) modalBackdrop.addEventListener("click", closeItemModal);

    const lbClose = document.getElementById("lightbox-close-btn");
    const lbBackdrop = document.getElementById("lightbox-backdrop");
    if (lbClose) lbClose.addEventListener("click", closeDrawingLightbox);
    if (lbBackdrop) lbBackdrop.addEventListener("click", closeDrawingLightbox);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        const lb = document.getElementById("drawing-lightbox");
        if (lb && !lb.classList.contains("is-hidden")) {
          closeDrawingLightbox();
          return;
        }
        const modal = document.getElementById("item-modal");
        if (modal && !modal.classList.contains("is-hidden")) {
          closeItemModal();
        }
      }
    });
  });
})();
