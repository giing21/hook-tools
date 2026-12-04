(() => {
  "use strict";

  const STORE_CFG = "giing_hook_cfg_v5";
  const STORE_FAV = "giing_hook_fav_v5";
  const STORE_HIST = "giing_hook_hist_v5";
  const DEFAULT_CFG = {
    ttsUrl: "https://e-tts-giing.vercel.app/api/tts",
    ttsBackup: "https://qebr-giing.vercel.app/api/tts",
    ttsStudio: "https://giing.mobie.in/text-to-speech",
    aiProvider: "auto_parallel",
    platform: "tiktok",
    aiKey: "",
    useWeb: true
  };

  const $ = id => document.getElementById(id);
  const setStatus = (cls, msg) => {
    const d = $("hkDot"), t = $("hkStatusTxt");
    if (d) d.className = "hk-dot " + cls;
    if (t) t.textContent = msg;
  };
  const loadJSON = (k, fb) => { try { return JSON.parse(localStorage.getItem(k) || "null") ?? fb; } catch { return fb; } };
  const saveJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  // Inject CSS tambahan v5.0 otomatis (Prompter fix, Bintang aktif, Viral Predictor Bar)
  function injectV5Styles() {
    if ($("hkV5Css")) return;
    const st = document.createElement("style");
    st.id = "hkV5Css";
    st.textContent = `
      .hk-vpred{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px;padding:7px 9px;border-radius:9px;background:rgba(15,23,42,.78);border:1px solid rgba(34,211,238,.2);font-size:.71rem;color:#cbd5e1}
      .hk-vpred b{color:#34d399}
      .hk-vbar{width:100%;height:5px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:3px}
      .hk-vbar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#6366f1,#22d3ee,#10b981);transition:width .25s}
      .hk-btn.saved{background:rgba(245,158,11,.22)!important;border-color:#f59e0b!important;color:#fde68a!important}
      .hk-tags-wrap{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}
      .hk-tag-pill{font-size:.7rem;padding:3px 8px;border-radius:999px;background:rgba(99,102,241,.16);color:#c7d2fe;border:1px solid rgba(99,102,241,.3);cursor:pointer}
      #hkTpModal{position:fixed;inset:0;background:rgba(4,7,14,.97);z-index:99999;display:none;flex-direction:column;padding:16px;color:#fff;font-family:system-ui,sans-serif}
      #hkTpModal.open{display:flex!important}
      #hkTpScroll{flex:1;overflow-y:auto;font-weight:700;line-height:1.55;padding:14vh 8px 42vh;text-align:center;font-size:26px;white-space:pre-line}
      #hkTpScroll.mirror{transform:scaleX(-1)}
      .hk-tp-ctrl{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;padding-top:10px;border-top:1px solid rgba(255,255,255,.14)}
      .hk-tp-ctrl button{padding:9px 13px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:#1a2338;color:#fff;font-size:.8rem;font-weight:600;cursor:pointer}
      .hk-tp-ctrl .primary{background:#0891b2;border-color:#22d3ee}
    `;
    document.head.appendChild(st);
  }

  function detectGPU() {
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl") || c.getContext("experimental-webgl");
      if (!gl) return "2D Compositor";
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      const r = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "WebGL GPU";
      return String(r).replace(/ANGLE \(|, .*\)|Direct3D.*|OpenGL ES/gi, "").trim().slice(0, 22) || "WebGL GPU";
    } catch { return "GPU Ready"; }
  }

  // Buat Teleprompter langsung di document.body agar 100% pasti bekerja di XtGem
  function ensureTeleprompter() {
    const oldTp = $("hkTeleprompter");
    if (oldTp) oldTp.remove();
    if ($("hkTpModal")) return $("hkTpModal");
    const m = document.createElement("div");
    m.id = "hkTpModal";
    m.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,.12);font-size:.8rem;color:#67e8f9;">' +
      '  <strong>🎥 Teleprompter Studio</strong><span id="hkTpSpdLbl">Speed: Normal</span>' +
      '</div>' +
      '<div id="hkTpScroll"></div>' +
      '<div class="hk-tp-ctrl">' +
      '  <button type="button" id="hkTpPlayBtn" class="primary">▶ Mulai Gulir</button>' +
      '  <button type="button" id="hkTpSlowBtn">− Pelan</button>' +
      '  <button type="button" id="hkTpFastBtn">+ Cepat</button>' +
      '  <button type="button" id="hkTpFontBtn">Aa Font</button>' +
      '  <button type="button" id="hkTpMirrorBtn">⇄ Mirror</button>' +
      '  <button type="button" id="hkTpCloseBtn" style="background:#7f1d1d;">✕ Tutup</button>' +
      '</div>';
    document.body.appendChild(m);
    return m;
  }

  function injectProUI(cfg, onSelectPlatform, onPickHistory) {
    const statusBar = $("hkDot")?.closest(".hk-status-bar");
    if (statusBar && !$("hkHwBar")) {
      const cores = navigator.hardwareConcurrency || 4;
      const hw = document.createElement("div");
      hw.id = "hkHwBar"; hw.className = "hk-hw-bar";
      hw.innerHTML =
        `<span>⚙ CPU ${cores}-Core • GPU: <b style="color:#e2e8f0;">${detectGPU()}</b></span>` +
        `<span id="hkFpsPill" class="hk-fps-pill">GPU • 60 FPS</span>`;
      statusBar.insertAdjacentElement("afterend", hw);

      const tk = document.createElement("div");
      tk.id = "hkTickerBox"; tk.className = "hk-ticker-box"; tk.style.display = "none";
      tk.innerHTML =
        '<div class="hk-ticker-head"><span>🕒 Riwayat Kreator Lokal (Tap untuk muat ulang)</span><button type="button" id="hkClearHist" class="hk-chip" style="padding:2px 8px;font-size:.66rem;">Bersihkan</button></div>' +
        '<div class="hk-ticker-view" id="hkTickerView"><div class="hk-ticker-track" id="hkTickerTrack"></div></div>';
      hw.insertAdjacentElement("afterend", tk);
    }

    const genBtn = $("generateBtn");
    if (genBtn && !$("hkPlatRow")) {
      const pr = document.createElement("div");
      pr.id = "hkPlatRow"; pr.className = "hk-plat-row";
      pr.innerHTML = [["tiktok","TikTok FYP"],["reels","IG Reels"],["shorts","YT Shorts"],["shopee","Shopee Video"]]
        .map(([id, nm]) => `<button type="button" class="hk-plat-btn${cfg.platform === id ? " active" : ""}" data-p="${id}">${nm}</button>`).join("");
      genBtn.insertAdjacentElement("beforebegin", pr);
      pr.onclick = e => {
        const b = e.target.closest("[data-p]"); if (!b) return;
        pr.querySelectorAll(".hk-plat-btn").forEach(x => x.classList.remove("active"));
        b.classList.add("active"); onSelectPlatform(b.dataset.p);
      };
    }

    const hostPanel = genBtn.closest(".hk-panel") || genBtn.parentElement;
    let mount = $("hkMountPoint");
    if (!mount) {
      mount = document.createElement("div");
      mount.id = "hkMountPoint";
      mount.style.marginTop = "14px";
      hostPanel.insertAdjacentElement("afterend", mount);
    }
    mount.innerHTML =
      '<div id="hkBrainLive" class="hk-brain" style="display:none;"></div>' +
      '<div id="hkHeadLive" class="hk-status-bar" style="display:none;"><span>Edit teks langsung • <b>Skrip</b> isi+CTA • <b>SRT</b> subtitle CapCut</span></div>' +
      '<div id="hkAreaLive"></div>' +
      '<div id="hkFavLive" class="hk-saved" style="display:none;margin-top:12px;">' +
      '  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
      '    <strong style="font-size:.86rem;color:#fde68a;">★ Hook Favorit Tersimpan (<span id="hkFavCount">0</span>)</strong>' +
      '    <button id="hkClearFavLive" type="button" class="hk-chip">Hapus Semua</button>' +
      '  </div>' +
      '  <div id="hkFavListLive"></div>' +
      '</div>';

    // Sembunyikan wadah lama di Blok 4 agar tidak dobel di bawah iklan
    ["brainBox","resultsHead","savedSection"].forEach(id => { if ($(id)) $(id).style.display = "none"; });
    if ($("resultsArea")) $("resultsArea").innerHTML = "";

    const track = $("hkTickerTrack");
    if (track) track.onclick = e => {
      const it = e.target.closest("[data-topic]");
      if (it) onPickHistory(it.dataset.topic);
    };
    return {
      brain: $("hkBrainLive"), head: $("hkHeadLive"), area: $("hkAreaLive"),
      favBox: $("hkFavLive"), favList: $("hkFavListLive"), favCount: $("hkFavCount"), favClear: $("hkClearFavLive")
    };
  }

  function startGpuLoop() {
    let frames = 0, lastFpsAt = performance.now(), lastTick = lastFpsAt, offset = 0, paused = false;
    const view = $("hkTickerView");
    if (view) {
      view.addEventListener("pointerenter", () => { paused = true; });
      view.addEventListener("pointerleave", () => { paused = false; });
      view.addEventListener("touchstart", () => { paused = true; }, { passive: true });
      view.addEventListener("touchend", () => { setTimeout(() => { paused = false; }, 1200); }, { passive: true });
    }
    function step(now) {
      frames++;
      const dt = Math.min(48, now - lastTick);
      lastTick = now;
      if (now - lastFpsAt >= 600) {
        const pill = $("hkFpsPill");
        if (pill) pill.textContent = `GPU • ${Math.min(120, Math.round((frames * 1000) / (now - lastFpsAt)))} FPS`;
        frames = 0; lastFpsAt = now;
      }
      const track = $("hkTickerTrack");
      if (track && !paused && track.dataset.scroll === "1") {
        const half = track.scrollWidth / 2;
        if (half > 20) {
          offset += dt * 0.045;
          if (offset >= half) offset -= half;
          track.style.transform = `translate3d(${-offset.toFixed(1)}px,0,0)`;
        }
      }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function init() {
    try {
      injectV5Styles();
      const DB = window.HOOK_DB, AI = window.HOOK_AI, genBtn = $("generateBtn");
      if (!DB?.predictViral || !AI?.generate || !genBtn) {
        return setStatus("err", "Update hook-data.js & hook-ai.js ke v5.0 di GitHub!");
      }

      let cfg = { ...DEFAULT_CFG, ...loadJSON(STORE_CFG, {}) };
      let hooks = [], lastInfo = null, activeAudio = null, activeIdx = null, voices = [], blobUrls = [];
      let isBusy = false, lastRunAt = 0;

      // Teleprompter state
      ensureTeleprompter();
      let tpRaf = null, tpSpeed = 0.75, tpFontIdx = 1, tpRunning = false;
      const tpFonts = [22, 28, 34];

      const ui = injectProUI(
        cfg,
        plat => { cfg.platform = plat; saveJSON(STORE_CFG, cfg); },
        topic => { if ($("topicInput")) { $("topicInput").value = topic; runGenerate(); } }
      );

      const el = {
        topic: $("topicInput"), niche: $("nicheSelect"), tone: $("toneSelect"),
        aiMode: $("aiModeSelect"), voiceMode: $("voiceMode"), voice: $("edgeVoiceSelect"),
        rate: $("rateRange"), rateVal: $("rateVal"), gen: genBtn,
        toast: $("hkToast"), cfgPanel: $("cfgPanel"), cfgToggle: $("cfgToggleBtn"),
        cfgTts: $("cfgTtsUrl"), cfgKey: $("cfgAiKey"), cfgWeb: $("cfgUseWeb"), cfgSave: $("cfgSaveBtn")
      };

      const toast = msg => {
        let t = el.toast;
        if (!t) { t = document.createElement("div"); t.id = "hkToast"; t.className = "hk-toast"; document.body.appendChild(t); el.toast = t; }
        t.textContent = msg; t.classList.add("show");
        clearTimeout(toast._t);
        toast._t = setTimeout(() => t.classList.remove("show"), 2600);
      };

      if (el.aiMode?.options.length) {
        el.aiMode.options[0].value = "auto_parallel";
        el.aiMode.options[0].textContent = "Turbo Paralel AI v5 (Otomatis)";
        el.aiMode.value = cfg.aiProvider === "local" ? "local" : "auto_parallel";
      }
      if (el.cfgTts) el.cfgTts.value = cfg.ttsUrl;
      if (el.cfgKey) el.cfgKey.value = cfg.aiKey;
      if (el.cfgWeb) el.cfgWeb.checked = !!cfg.useWeb;

      const loadVoices = () => { if ("speechSynthesis" in window) voices = speechSynthesis.getVoices(); };
      loadVoices();
      if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = loadVoices;

      setStatus("ok", "Engine Siap v5.0 • Hybrid Parallel AI + Viral Predictor");

      // === Teleprompter Controller (Smooth rAF) ===
      function stopTP() {
        tpRunning = false;
        if (tpRaf) { cancelAnimationFrame(tpRaf); tpRaf = null; }
        if ($("hkTpPlayBtn")) $("hkTpPlayBtn").textContent = "▶ Mulai Gulir";
      }
      function stepTP() {
        if (!tpRunning) return;
        const sc = $("hkTpScroll");
        if (sc) sc.scrollTop += tpSpeed;
        tpRaf = requestAnimationFrame(stepTP);
      }
      function openTP(text) {
        stopTP();
        const modal = $("hkTpModal"), sc = $("hkTpScroll");
        if (!modal || !sc) return;
        sc.textContent = text;
        sc.scrollTop = 0;
        sc.style.fontSize = tpFonts[tpFontIdx] + "px";
        modal.classList.add("open");
        document.body.style.overflow = "hidden";
      }
      $("hkTpPlayBtn").onclick = () => {
        if (tpRunning) return stopTP();
        tpRunning = true;
        $("hkTpPlayBtn").textContent = "⏸ Jeda";
        tpRaf = requestAnimationFrame(stepTP);
      };
      $("hkTpSlowBtn").onclick = () => {
        tpSpeed = Math.max(0.3, +(tpSpeed - 0.25).toFixed(2));
        $("hkTpSpdLbl").textContent = `Speed: ${tpSpeed}x`;
      };
      $("hkTpFastBtn").onclick = () => {
        tpSpeed = Math.min(2.5, +(tpSpeed + 0.25).toFixed(2));
        $("hkTpSpdLbl").textContent = `Speed: ${tpSpeed}x`;
      };
      $("hkTpFontBtn").onclick = () => {
        tpFontIdx = (tpFontIdx + 1) % tpFonts.length;
        $("hkTpScroll").style.fontSize = tpFonts[tpFontIdx] + "px";
      };
      $("hkTpMirrorBtn").onclick = () => $("hkTpScroll").classList.toggle("mirror");
      $("hkTpCloseBtn").onclick = () => {
        stopTP();
        $("hkTpModal").classList.remove("open");
        document.body.style.overflow = "";
      };

      // === History Ticker ===
      function renderHistoryTicker() {
        const box = $("hkTickerBox"), track = $("hkTickerTrack");
        if (!box || !track) return;
        const list = loadJSON(STORE_HIST, []);
        if (!list.length) { box.style.display = "none"; track.dataset.scroll = "0"; return; }
        box.style.display = "block";
        const row = list.map(h => {
          const safe = String(h.topic || "").replace(/"/g, "&quot;");
          return `<span class="hk-tick-item" data-topic="${safe}"><b>${h.score}/100</b> ${String(h.hook || "").slice(0, 50)}...</span>`;
        }).join("");
        track.innerHTML = row + row;
        track.dataset.scroll = "1";
      }
      function pushHistory(topic, hook, score) {
        const list = loadJSON(STORE_HIST, []).filter(x => x.topic.toLowerCase() !== topic.toLowerCase());
        list.unshift({ topic, hook, score, at: Date.now() });
        saveJSON(STORE_HIST, list.slice(0, 14));
        renderHistoryTicker();
      }
      if ($("hkClearHist")) $("hkClearHist").onclick = () => { localStorage.removeItem(STORE_HIST); renderHistoryTicker(); toast("Riwayat dibersihkan."); };

      // === Favorites (Auto-Visible di Atas Iklan) ===
      function getFavs() { return loadJSON(STORE_FAV, []); }
      function renderFavs() {
        const list = getFavs();
        ui.favBox.style.display = list.length ? "block" : "none";
        ui.favCount.textContent = list.length;
        ui.favList.innerHTML = "";
        list.forEach((txt, idx) => {
          const row = document.createElement("div"); row.className = "hk-saved-row";
          const sp = document.createElement("span"); sp.textContent = txt;
          const bx = document.createElement("div"); bx.style.cssText = "display:flex;gap:5px;flex-shrink:0;";
          const tp = document.createElement("button"); tp.className = "hk-chip"; tp.textContent = "🎥";
          tp.onclick = () => openTP(txt);
          const cp = document.createElement("button"); cp.className = "hk-chip"; cp.textContent = "Salin";
          cp.onclick = () => { navigator.clipboard?.writeText(txt); toast("Favorit disalin!"); };
          const dl = document.createElement("button"); dl.className = "hk-chip"; dl.textContent = "×";
          dl.onclick = () => { saveJSON(STORE_FAV, getFavs().filter((_, k) => k !== idx)); renderFavs(); syncStarButtons(); };
          bx.append(tp, cp, dl); row.append(sp, bx); ui.favList.appendChild(row);
        });
      }
      function syncStarButtons() {
        const favs = new Set(getFavs());
        hooks.forEach((h, i) => {
          const b = ui.area.querySelector(`button[data-a="save"][data-i="${i}"]`);
          if (!b) return;
          const on = favs.has(h.text.trim());
          b.classList.toggle("saved", on);
          b.textContent = on ? "★ Tersimpan" : "★ Simpan";
        });
      }
      ui.favClear.onclick = () => { localStorage.removeItem(STORE_FAV); renderFavs(); syncStarButtons(); toast("Semua favorit dihapus."); };

      // === Audio TTS ===
      function stopAudio() {
        if ("speechSynthesis" in window) speechSynthesis.cancel();
        if (activeAudio) { activeAudio.pause(); activeAudio = null; }
        document.querySelectorAll(".hk-card.speaking").forEach(c => c.classList.remove("speaking"));
        document.querySelectorAll(".hk-btn-play.active").forEach(b => { b.classList.remove("active"); b.textContent = "▶ Putar"; });
        activeIdx = null;
      }
      async function fetchEdgeAudio(text, voice, rateNum) {
        const pct = Math.round((rateNum - 1) * 100);
        const rateStr = `${pct >= 0 ? "+" : ""}${pct}%`;
        for (const base of [cfg.ttsUrl, cfg.ttsBackup].filter(Boolean)) {
          try {
            const r1 = await AI.fetchWithTimeout(base, {
              method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ text, voice, rate: rateStr })
            }, 12000);
            if (r1.ok && /audio|octet/i.test(r1.headers.get("content-type") || "")) return await r1.blob();
            const sep = base.includes("?") ? "&" : "?";
            const r2 = await AI.fetchWithTimeout(`${base}${sep}text=${encodeURIComponent(text)}&voice=${encodeURIComponent(voice)}&rate=${encodeURIComponent(rateStr)}`, {}, 12000);
            if (r2.ok && /audio|octet/i.test(r2.headers.get("content-type") || "")) return await r2.blob();
          } catch {}
        }
        throw new Error("Server TTS sibuk");
      }
      async function playHook(i, btn) {
        if (activeIdx === i) return stopAudio();
        stopAudio();
        const raw = hooks[i]?.text?.trim();
        if (!raw) return toast("Teks hook kosong.");
        const spoken = DB.normalizeTTS(raw);
        const rate = parseFloat(el.rate?.value || "1.1");
        const card = btn.closest(".hk-card");

        if (el.voiceMode?.value === "edge_api") {
          try {
            activeIdx = i; card?.classList.add("speaking");
            btn.classList.add("active"); btn.textContent = "⏳ Render MP3...";
            const blob = await fetchEdgeAudio(spoken, el.voice?.value || "id-ID-ArdiNeural", rate);
            const url = URL.createObjectURL(blob); blobUrls.push(url);
            const au = $("au-" + i), dl = $("dl-" + i);
            if (au) { au.src = url; au.style.display = "block"; activeAudio = au; au.onended = stopAudio; await au.play(); }
            if (dl) { dl.href = url; dl.download = `hook-${i + 1}.mp3`; dl.style.display = "inline-block"; }
            btn.textContent = "■ Stop"; toast("MP3 Edge-TTS siap!");
            return;
          } catch { toast("Edge-TTS sibuk — otomatis pakai Browser TTS."); stopAudio(); }
        }
        if (!("speechSynthesis" in window)) return toast("Browser tidak mendukung TTS.");
        const u = new SpeechSynthesisUtterance(spoken);
        u.lang = "id-ID"; u.rate = rate;
        const idV = voices.find(v => /id[-_]ID/i.test(v.lang)) || voices.find(v => /indones/i.test(v.name));
        if (idV) u.voice = idV;
        activeIdx = i; card?.classList.add("speaking");
        btn.classList.add("active"); btn.textContent = "■ Stop";
        u.onend = u.onerror = stopAudio;
        speechSynthesis.speak(u);
      }

      function downloadSRT(i) {
        const srt = DB.buildSRT(hooks[i].text, parseFloat(el.rate?.value || "1.1"));
        const blob = new Blob([srt], { type: "text/plain;charset=utf-8" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob); a.download = `subtitle-hook-${i + 1}.srt`; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
        toast("File .SRT siap impor ke CapCut!");
      }

      function updateMeta(i) {
        const m = DB.predictViral(hooks[i].text, parseFloat(el.rate?.value || "1.1"), lastInfo);
        if ($("m-" + i)) { $("m-" + i).className = "hk-meter " + m.cls; $("m-" + i).textContent = m.label; }
        if ($("s-" + i)) $("s-" + i).textContent = `Viral ${m.score}/100`;
        if ($("vp-" + i)) $("vp-" + i).innerHTML =
          `<span>📈 Prediksi Retensi: <b>Dtk1 ${m.ret.d1}%</b> → <b>Dtk2 ${m.ret.d2}%</b> → <b>Dtk3 ${m.ret.d3}%</b></span>` +
          `<div class="hk-vbar"><i style="width:${m.score}%"></i></div>`;
      }

      function renderAll(res) {
        lastInfo = res.info;
        const tags = res.hashtags || DB.buildHashtags(res.info);
        ui.brain.style.display = "block";
        ui.brain.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
            <strong style="font-size:.8rem;color:#67e8f9;">⚡ ${res.engine} (${res.elapsed || "fast"})</strong>
            <span class="hk-chip" style="cursor:default;">${res.info.platform.name} • ${(res.info.niche || "umum").toUpperCase()}</span>
          </div>
          ${res.info.intentSummary ? `<div style="margin-top:6px;font-size:.76rem;color:#e2e8f0;">🎯 <b>Maksud Terdeteksi:</b> ${res.info.intentSummary}</div>` : ""}
          <div class="hk-brain-grid">
            <div class="hk-stat"><span>Target Audiens</span><strong>${res.info.audience}</strong></div>
            <div class="hk-stat"><span>Pemicu Emosi</span><strong>${res.info.emotion}</strong></div>
            <div class="hk-stat"><span>Sudut Pandang</span><strong>${res.info.angle}</strong></div>
          </div>
          ${res.webFact ? `<div style="margin-top:7px;font-size:.73rem;color:#94a3b8;">🌐 <b>Riset Web:</b> ${res.webFact}</div>` : ""}
          <div class="hk-tags-wrap" id="hkAllTags">
            ${tags.map(t => `<span class="hk-tag-pill">${t}</span>`).join("")}
            <button type="button" id="hkCopyTags" class="hk-chip" style="padding:2px 9px;font-size:.7rem;">Salin 10 Hashtag</button>
          </div>
        `;
        if ($("hkCopyTags")) $("hkCopyTags").onclick = () => {
          navigator.clipboard?.writeText(tags.join(" "));
          toast("10 Hashtag relevan disalin!");
        };

        const rate = parseFloat(el.rate?.value || "1.1");
        const favSet = new Set(getFavs());
        const frag = document.createDocumentFragment();
        ui.head.style.display = "flex";
        ui.area.innerHTML = "";

        hooks.forEach((item, i) => {
          const m = DB.predictViral(item.text, rate, lastInfo);
          const isFav = favSet.has(item.text.trim());
          const card = document.createElement("div");
          card.className = "hk-card";
          card.style.contentVisibility = "visible";
          card.innerHTML = `
            <div class="hk-card-top">
              <span class="hk-tag">${item.label}${item.by ? ` • ${item.by}` : ""}</span>
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                <span class="hk-score" id="s-${i}">Viral ${m.score}/100</span>
                <span class="hk-meter ${m.cls}" id="m-${i}">${m.label}</span>
              </div>
            </div>
            <div class="hk-vpred" id="vp-${i}">
              <span>📈 Prediksi Retensi: <b>Dtk1 ${m.ret.d1}%</b> → <b>Dtk2 ${m.ret.d2}%</b> → <b>Dtk3 ${m.ret.d3}%</b></span>
              <div class="hk-vbar"><i style="width:${m.score}%"></i></div>
            </div>
            <textarea class="hk-editor" id="ed-${i}" aria-label="Edit hook"></textarea>
            <div class="hk-cue"><strong>Intonasi:</strong> ${item.intonation}<br><strong>Visual 3 Detik:</strong> ${item.visual}</div>
            <div class="hk-script-box" id="sc-${i}"></div>
            <div class="hk-acts">
              <button type="button" class="hk-btn hk-btn-play" data-a="play" data-i="${i}">▶ Putar</button>
              <a class="hk-btn hk-btn-dl" id="dl-${i}">⬇ MP3</a>
              <button type="button" class="hk-btn" data-a="srt" data-i="${i}">⬇ SRT</button>
              <button type="button" class="hk-btn" data-a="script" data-i="${i}">📄 Skrip</button>
              <button type="button" class="hk-btn" data-a="tp" data-i="${i}">🎥 Prompter</button>
              <button type="button" class="hk-btn" data-a="copy" data-i="${i}">Salin</button>
              <button type="button" class="hk-btn" data-a="studio" data-i="${i}">Studio TTS ↗</button>
              <button type="button" class="hk-btn${isFav ? " saved" : ""}" data-a="save" data-i="${i}">${isFav ? "★ Tersimpan" : "★ Simpan"}</button>
            </div>
            <audio class="hk-audio" id="au-${i}" controls></audio>
          `;
          const ed = card.querySelector("#ed-" + i);
          ed.value = item.text;
          ed.addEventListener("input", () => { hooks[i].text = ed.value; updateMeta(i); syncStarButtons(); });
          card.querySelector("#sc-" + i).textContent = item.script;
          frag.appendChild(card);
        });
        ui.area.appendChild(frag);
      }

      async function runGenerate() {
        const raw = (el.topic?.value || "").trim();
        if (!raw) { toast("Masukkan topik atau ide konten dulu!"); el.topic?.focus(); return; }
        if (isBusy) return toast("AI masih memproses...");
        const now = Date.now();
        if (now - lastRunAt < 2500) return toast("Anti-spam: tunggu sebentar.");

        isBusy = true; lastRunAt = now; stopAudio();
        blobUrls.forEach(u => URL.revokeObjectURL(u)); blobUrls = [];

        if (el.aiMode) { cfg.aiProvider = el.aiMode.value; saveJSON(STORE_CFG, cfg); }
        el.gen.disabled = true;
        el.gen.textContent = "⏳ Multi-AI Paralel + Viral Predictor Bekerja...";

        try {
          const res = await AI.generate(raw, el.niche?.value || "umum", el.tone?.value || "santai", cfg.platform, cfg);
          hooks = res.hooks;
          renderAll(res);
          const topScore = DB.predictViral(hooks[0].text, parseFloat(el.rate?.value || "1.1"), res.info).score;
          pushHistory(raw, hooks[0].text, topScore);
          toast(res.fromCache ? "Hasil instan dari cache!" : `5 Hook siap (${res.elapsed}) • Skor puncak ${topScore}/100!`);
          ui.brain.scrollIntoView({ behavior: "smooth", block: "start" });
        } finally {
          isBusy = false; el.gen.disabled = false;
          el.gen.textContent = "⚡ Buat 5 Hook Psikologis + Skrip";
        }
      }

      el.gen.onclick = runGenerate;
      if (el.topic) el.topic.onkeydown = e => { if (e.key === "Enter") runGenerate(); };
      if (el.rate) el.rate.oninput = () => {
        if (el.rateVal) el.rateVal.textContent = parseFloat(el.rate.value).toFixed(2) + "x";
        hooks.forEach((_, i) => updateMeta(i));
      };
      if ($("quickChips")) $("quickChips").onclick = e => {
        const b = e.target.closest(".hk-chip");
        if (b && el.topic) { el.topic.value = b.dataset.t; runGenerate(); }
      };
      if (el.cfgToggle && el.cfgPanel) el.cfgToggle.onclick = () => {
        el.cfgPanel.style.display = el.cfgPanel.style.display === "none" ? "block" : "none";
      };
      if (el.cfgSave) el.cfgSave.onclick = () => {
        cfg.ttsUrl = el.cfgTts?.value.trim() || DEFAULT_CFG.ttsUrl;
        cfg.aiKey = el.cfgKey?.value.trim() || "";
        cfg.useWeb = !!el.cfgWeb?.checked;
        saveJSON(STORE_CFG, cfg);
        if (el.cfgPanel) el.cfgPanel.style.display = "none";
        toast("Pengaturan tersimpan!");
      };
      ui.area.onclick = e => {
        const b = e.target.closest("[data-a]"); if (!b) return;
        const i = +b.dataset.i, a = b.dataset.a, it = hooks[i]; if (!it) return;
        if (a === "play") playHook(i, b);
        else if (a === "srt") downloadSRT(i);
        else if (a === "script") $("sc-" + i)?.classList.toggle("open");
        else if (a === "tp") openTP(it.script || it.text);
        else if (a === "copy") { navigator.clipboard?.writeText(it.text); toast("Hook disalin!"); }
        else if (a === "studio") window.open(`${cfg.ttsStudio}?text=${encodeURIComponent(it.text)}`, "_blank");
        else if (a === "save") {
          const cleanTxt = it.text.trim();
          let list = getFavs();
          if (list.includes(cleanTxt)) {
            list = list.filter(x => x !== cleanTxt);
            toast("Dihapus dari favorit.");
          } else {
            list.unshift(cleanTxt);
            toast("Disimpan ke ★ Favorit di bawah!");
          }
          saveJSON(STORE_FAV, list.slice(0, 30));
          renderFavs(); syncStarButtons();
        }
      };

      renderFavs();
      renderHistoryTicker();
      startGpuLoop();
    } catch (err) {
      setStatus("err", "Error init: " + err.message);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
