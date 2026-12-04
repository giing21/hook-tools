(() => {
  "use strict";

  const STORE_CFG = "giing_hook_cfg_v4";
  const STORE_FAV = "giing_hook_fav_v2";
  const STORE_HIST = "giing_hook_hist_v4";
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

  function injectProBars(cfg, onSelectPlatform, onPickHistory) {
    const statusBar = $("hkDot")?.closest(".hk-status-bar");
    // 1. Hardware GPU+CPU + Live FPS bar + Smooth History Ticker
    if (statusBar && !$("hkHwBar")) {
      const cores = navigator.hardwareConcurrency || 4;
      const gpu = detectGPU();
      const hw = document.createElement("div");
      hw.id = "hkHwBar";
      hw.className = "hk-hw-bar";
      hw.innerHTML =
        `<span>⚙ CPU ${cores}-Core • GPU: <b style="color:#e2e8f0;">${gpu}</b></span>` +
        `<span id="hkFpsPill" class="hk-fps-pill">GPU • 60 FPS</span>`;
      statusBar.insertAdjacentElement("afterend", hw);

      const tk = document.createElement("div");
      tk.id = "hkTickerBox";
      tk.className = "hk-ticker-box";
      tk.style.display = "none";
      tk.innerHTML =
        '<div class="hk-ticker-head"><span>🕒 Riwayat Kreator Lokal (Tap untuk muat ulang)</span><button type="button" id="hkClearHist" class="hk-chip" style="padding:2px 8px;font-size:.66rem;">Bersihkan</button></div>' +
        '<div class="hk-ticker-view" id="hkTickerView"><div class="hk-ticker-track" id="hkTickerTrack"></div></div>';
      hw.insertAdjacentElement("afterend", tk);
    }

    // 2. Platform Switcher (TikTok / Reels / Shorts / Shopee)
    const genBtn = $("generateBtn");
    if (genBtn && !$("hkPlatRow")) {
      const pr = document.createElement("div");
      pr.id = "hkPlatRow";
      pr.className = "hk-plat-row";
      const list = [
        ["tiktok", "TikTok FYP"], ["reels", "IG Reels"],
        ["shorts", "YT Shorts"], ["shopee", "Shopee Video"]
      ];
      pr.innerHTML = list.map(([id, nm]) =>
        `<button type="button" class="hk-plat-btn${cfg.platform === id ? " active" : ""}" data-p="${id}">${nm}</button>`
      ).join("");
      genBtn.insertAdjacentElement("beforebegin", pr);
      pr.onclick = e => {
        const b = e.target.closest("[data-p]");
        if (!b) return;
        pr.querySelectorAll(".hk-plat-btn").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        onSelectPlatform(b.dataset.p);
      };
    }

    // 3. Wadah hasil tepat di bawah tombol Generate (di atas iklan XtGem)
    const hostPanel = genBtn.closest(".hk-panel") || genBtn.parentElement;
    let mount = $("hkMountPoint");
    if (!mount) {
      mount = document.createElement("div");
      mount.id = "hkMountPoint";
      mount.style.marginTop = "14px";
      hostPanel.insertAdjacentElement("afterend", mount);
    }
    if (!$("hkBrainLive")) {
      mount.innerHTML =
        '<div id="hkBrainLive" class="hk-brain" style="display:none;"></div>' +
        '<div id="hkHeadLive" class="hk-status-bar" style="display:none;"><span>Tap teks untuk edit • <b>Skrip</b> isi+CTA • <b>SRT</b> subtitle CapCut</span></div>' +
        '<div id="hkAreaLive"></div>';
    }
    ["brainBox", "resultsHead"].forEach(id => { if ($(id)) $(id).style.display = "none"; });
    if ($("resultsArea")) $("resultsArea").innerHTML = "";

    const track = $("hkTickerTrack");
    if (track) track.onclick = e => {
      const it = e.target.closest("[data-topic]");
      if (it) onPickHistory(it.dataset.topic);
    };

    return { brain: $("hkBrainLive"), head: $("hkHeadLive"), area: $("hkAreaLive") };
  }

  // Smooth GPU Ticker + Real-Time FPS Loop
  function startGpuLoop() {
    let frames = 0, lastFpsAt = performance.now(), lastTick = lastFpsAt;
    let offset = 0, paused = false;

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
        const fps = Math.round((frames * 1000) / (now - lastFpsAt));
        const pill = $("hkFpsPill");
        if (pill) pill.textContent = `GPU • ${Math.min(120, fps)} FPS`;
        frames = 0;
        lastFpsAt = now;
      }

      const track = $("hkTickerTrack");
      if (track && !paused && track.dataset.scroll === "1") {
        const half = track.scrollWidth / 2;
        if (half > 20) {
          offset += dt * 0.045; // Kecepatan smooth konstan di 60Hz maupun 120Hz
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
      const DB = window.HOOK_DB, AI = window.HOOK_AI, genBtn = $("generateBtn");
      if (!DB?.analyzeTopic || !AI?.generate || !genBtn) {
        return setStatus("err", "File v4.0 belum lengkap di GitHub.");
      }

      let cfg = { ...DEFAULT_CFG, ...loadJSON(STORE_CFG, {}) };
      let hooks = [], activeAudio = null, activeIdx = null, voices = [], blobUrls = [];
      let tpTimer = null, isBusy = false, lastRunAt = 0;

      const ui = injectProBars(
        cfg,
        plat => { cfg.platform = plat; saveJSON(STORE_CFG, cfg); },
        topic => { if ($("topicInput")) { $("topicInput").value = topic; runGenerate(); } }
      );

      const el = {
        topic: $("topicInput"), niche: $("nicheSelect"), tone: $("toneSelect"),
        aiMode: $("aiModeSelect"), voiceMode: $("voiceMode"), voice: $("edgeVoiceSelect"),
        rate: $("rateRange"), rateVal: $("rateVal"), gen: genBtn,
        brain: ui.brain, head: ui.head, area: ui.area,
        savedSec: $("savedSection"), savedList: $("savedList"), clearSaved: $("clearSavedBtn"),
        toast: $("hkToast"), cfgPanel: $("cfgPanel"), cfgToggle: $("cfgToggleBtn"),
        cfgTts: $("cfgTtsUrl"), cfgKey: $("cfgAiKey"), cfgWeb: $("cfgUseWeb"), cfgSave: $("cfgSaveBtn"),
        tp: $("hkTeleprompter"), tpText: $("hkTpText"), tpPlay: $("hkTpPlay"), tpClose: $("hkTpClose")
      };

      const toast = msg => {
        if (!el.toast) return;
        el.toast.textContent = msg;
        el.toast.classList.add("show");
        clearTimeout(toast._t);
        toast._t = setTimeout(() => el.toast.classList.remove("show"), 2600);
      };

      if (el.aiMode?.options.length) {
        el.aiMode.options[0].value = "auto_parallel";
        el.aiMode.options[0].textContent = "Turbo Paralel AI (Otomatis)";
        el.aiMode.value = cfg.aiProvider === "local" ? "local" : "auto_parallel";
      }
      if (el.cfgTts) el.cfgTts.value = cfg.ttsUrl;
      if (el.cfgKey) el.cfgKey.value = cfg.aiKey;
      if (el.cfgWeb) el.cfgWeb.checked = !!cfg.useWeb;

      const loadVoices = () => { if ("speechSynthesis" in window) voices = speechSynthesis.getVoices(); };
      loadVoices();
      if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = loadVoices;

      setStatus("ok", "Engine Siap v4.0 • Turbo Multi-AI + GPU/CPU Aktif");

      // === History Smooth Running Text ===
      function renderHistoryTicker() {
        const box = $("hkTickerBox"), track = $("hkTickerTrack");
        if (!box || !track) return;
        const list = loadJSON(STORE_HIST, []);
        if (!list.length) { box.style.display = "none"; track.dataset.scroll = "0"; return; }
        box.style.display = "block";
        const buildRow = () => list.map(h => {
          const safeTopic = String(h.topic || "").replace(/"/g, "&quot;");
          const shortHook = String(h.hook || "").slice(0, 52);
          return `<span class="hk-tick-item" data-topic="${safeTopic}"><b>${h.score}/100</b> ${shortHook}...</span>`;
        }).join("");
        const row = buildRow();
        // Gandakan track untuk loop tak terputus (seamless marquee)
        track.innerHTML = row + row;
        track.dataset.scroll = "1";
      }

      function pushHistory(topic, firstHook, score) {
        const list = loadJSON(STORE_HIST, []).filter(x => x.topic.toLowerCase() !== topic.toLowerCase());
        list.unshift({ topic, hook: firstHook, score, at: Date.now() });
        saveJSON(STORE_HIST, list.slice(0, 14));
        renderHistoryTicker();
      }

      if ($("hkClearHist")) $("hkClearHist").onclick = () => {
        localStorage.removeItem(STORE_HIST);
        renderHistoryTicker();
        toast("Riwayat lokal dibersihkan.");
      };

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
            btn.textContent = "■ Stop";
            toast("MP3 Edge-TTS siap!");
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
        a.href = URL.createObjectURL(blob);
        a.download = `subtitle-hook-${i + 1}.srt`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
        toast("File .SRT siap impor ke CapCut!");
      }

      function updateMeta(i) {
        const m = DB.scoreHook(hooks[i].text, parseFloat(el.rate?.value || "1.1"));
        if ($("m-" + i)) { $("m-" + i).className = "hk-meter " + m.cls; $("m-" + i).textContent = m.label; }
        if ($("s-" + i)) $("s-" + i).textContent = `Viral ${m.score}/100`;
      }

      function renderAll(res) {
        el.brain.style.display = "block";
        el.brain.innerHTML = `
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
          ${res.webFact ? `<div style="margin-top:7px;font-size:.73rem;color:#94a3b8;">🌐 <b>Riset Web Terverifikasi:</b> ${res.webFact}</div>` : ""}
        `;

        const rate = parseFloat(el.rate?.value || "1.1");
        const frag = document.createDocumentFragment();
        el.head.style.display = "flex";
        el.area.innerHTML = "";

        hooks.forEach((item, i) => {
          const m = DB.scoreHook(item.text, rate);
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
              <button type="button" class="hk-btn" data-a="save" data-i="${i}">★</button>
            </div>
            <audio class="hk-audio" id="au-${i}" controls></audio>
          `;
          const ed = card.querySelector("#ed-" + i);
          ed.value = item.text;
          ed.addEventListener("input", () => { hooks[i].text = ed.value; updateMeta(i); });
          card.querySelector("#sc-" + i).textContent = item.script;
          frag.appendChild(card);
        });
        el.area.appendChild(frag);
      }

      async function runGenerate() {
        const raw = (el.topic?.value || "").trim();
        if (!raw) { toast("Masukkan topik atau ide kasar dulu!"); el.topic?.focus(); return; }
        if (isBusy) return toast("AI masih memproses...");
        const now = Date.now();
        if (now - lastRunAt < 3000) return toast("Anti-spam: tunggu 3 detik.");

        isBusy = true; lastRunAt = now;
        stopAudio();
        blobUrls.forEach(u => URL.revokeObjectURL(u));
        blobUrls = [];

        if (el.aiMode) { cfg.aiProvider = el.aiMode.value; saveJSON(STORE_CFG, cfg); }
        el.gen.disabled = true;
        el.gen.textContent = "⏳ Turbo Multi-AI Menganalisis Intent & Meracik Hook...";

        try {
          const res = await AI.generate(raw, el.niche?.value || "umum", el.tone?.value || "santai", cfg.platform, cfg);
          hooks = res.hooks;
          renderAll(res);
          const topScore = DB.scoreHook(hooks[0].text, parseFloat(el.rate?.value || "1.1")).score;
          pushHistory(raw, hooks[0].text, topScore);
          toast(res.fromCache ? "Hasil instan dari cache!" : `5 Hook siap dalam ${res.elapsed}!`);
          el.brain.scrollIntoView({ behavior: "smooth", block: "start" });
        } finally {
          isBusy = false;
          el.gen.disabled = false;
          el.gen.textContent = "⚡ Buat 5 Hook Psikologis + Skrip";
        }
      }

      function renderFavs() {
        if (!el.savedSec || !el.savedList) return;
        const list = loadJSON(STORE_FAV, []);
        el.savedSec.style.display = list.length ? "block" : "none";
        el.savedList.innerHTML = "";
        list.forEach((txt, idx) => {
          const row = document.createElement("div"); row.className = "hk-saved-row";
          const sp = document.createElement("span"); sp.textContent = txt;
          const bx = document.createElement("div"); bx.style.cssText = "display:flex;gap:5px;flex-shrink:0;";
          const cp = document.createElement("button"); cp.className = "hk-chip"; cp.textContent = "Salin";
          cp.onclick = () => { navigator.clipboard?.writeText(txt); toast("Favorit disalin!"); };
          const dl = document.createElement("button"); dl.className = "hk-chip"; dl.textContent = "×";
          dl.onclick = () => { saveJSON(STORE_FAV, loadJSON(STORE_FAV, []).filter((_, k) => k !== idx)); renderFavs(); };
          bx.append(cp, dl); row.append(sp, bx); el.savedList.appendChild(row);
        });
      }

      function openTP(text) {
        if (!el.tp || !el.tpText) return;
        el.tpText.textContent = text; el.tpText.scrollTop = 0;
        el.tp.style.display = "flex"; el.tp.classList.add("open");
      }
      if (el.tpPlay) el.tpPlay.onclick = () => {
        if (tpTimer) { clearInterval(tpTimer); tpTimer = null; el.tpPlay.textContent = "▶ Mulai Gulir"; return; }
        el.tpPlay.textContent = "⏸ Jeda";
        tpTimer = setInterval(() => { el.tpText.scrollTop += 1; }, 28);
      };
      if (el.tpClose) el.tpClose.onclick = () => {
        if (tpTimer) { clearInterval(tpTimer); tpTimer = null; if (el.tpPlay) el.tpPlay.textContent = "▶ Mulai Gulir"; }
        el.tp.classList.remove("open"); el.tp.style.display = "none";
      };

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
      el.area.onclick = e => {
        const b = e.target.closest("[data-a]");
        if (!b) return;
        const i = +b.dataset.i, a = b.dataset.a, it = hooks[i];
        if (!it) return;
        if (a === "play") playHook(i, b);
        else if (a === "srt") downloadSRT(i);
        else if (a === "script") $("sc-" + i)?.classList.toggle("open");
        else if (a === "tp") openTP(it.script || it.text);
        else if (a === "copy") { navigator.clipboard?.writeText(it.text); toast("Hook disalin!"); }
        else if (a === "studio") window.open(`${cfg.ttsStudio}?text=${encodeURIComponent(it.text)}`, "_blank");
        else if (a === "save") {
          const list = loadJSON(STORE_FAV, []);
          if (list.includes(it.text)) return toast("Sudah ada di favorit.");
          list.unshift(it.text); saveJSON(STORE_FAV, list.slice(0, 25));
          renderFavs(); toast("Disimpan ke favorit!");
        }
      };
      if (el.clearSaved) el.clearSaved.onclick = () => { localStorage.removeItem(STORE_FAV); renderFavs(); toast("Favorit dibersihkan."); };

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
