(() => {
  "use strict";

  const STORE_CFG = "giing_hook_cfg_v2";
  const STORE_FAV = "giing_hook_fav_v2";
  const DEFAULT_CFG = {
    // Daftar endpoint Edge-TTS Vercel milikmu (otomatis dicoba berurutan)
    ttsUrl: "https://e-tts-giing.vercel.app/api/tts",
    ttsBackup: "https://qebr-giing.vercel.app/api/tts",
    ttsStudio: "https://giing.mobie.in/text-to-speech",
    aiProvider: "pollinations",
    aiKey: "",
    useWeb: true
  };

  function loadCfg() {
    try { return { ...DEFAULT_CFG, ...JSON.parse(localStorage.getItem(STORE_CFG) || "{}") }; }
    catch { return { ...DEFAULT_CFG }; }
  }
  function saveCfg(c) { localStorage.setItem(STORE_CFG, JSON.stringify(c)); }

  function init() {
    const DB = window.HOOK_DB;
    const AI = window.HOOK_AI;
    const $ = id => document.getElementById(id);

    const statusDot = $("hkDot");
    const statusTxt = $("hkStatusTxt");
    if (!DB || !AI || !$("generateBtn")) {
      if (statusDot) statusDot.className = "hk-dot err";
      if (statusTxt) statusTxt.textContent = "Modul belum lengkap — cek file GitHub";
      return;
    }

    let cfg = loadCfg();
    let hooks = [], activeAudio = null, activeIdx = null, voices = [], blobUrls = [], tpTimer = null;

    const el = {
      topic: $("topicInput"), niche: $("nicheSelect"), tone: $("toneSelect"),
      aiMode: $("aiModeSelect"), voiceMode: $("voiceMode"), voice: $("edgeVoiceSelect"),
      rate: $("rateRange"), rateVal: $("rateVal"), gen: $("generateBtn"),
      brain: $("brainBox"), head: $("resultsHead"), area: $("resultsArea"),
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

    // Sinkronkan UI setting
    if (el.aiMode) el.aiMode.value = cfg.aiProvider;
    if (el.cfgTts) el.cfgTts.value = cfg.ttsUrl;
    if (el.cfgKey) el.cfgKey.value = cfg.aiKey;
    if (el.cfgWeb) el.cfgWeb.checked = !!cfg.useWeb;

    const loadVoices = () => { if ("speechSynthesis" in window) voices = speechSynthesis.getVoices(); };
    loadVoices();
    if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = loadVoices;

    if (statusDot) statusDot.className = "hk-dot ok";
    if (statusTxt) statusTxt.textContent = "Engine Siap • Hybrid AI + Edge-TTS Aktif";

    function stopAudio() {
      if ("speechSynthesis" in window) speechSynthesis.cancel();
      if (activeAudio) { activeAudio.pause(); activeAudio = null; }
      document.querySelectorAll(".hk-card.speaking").forEach(c => c.classList.remove("speaking"));
      document.querySelectorAll(".hk-btn-play.active").forEach(b => {
        b.classList.remove("active"); b.textContent = "▶ Putar";
      });
      activeIdx = null;
    }

    async function fetchEdgeAudio(text, voice, rateNum) {
      const pct = Math.round((rateNum - 1) * 100);
      const rateStr = `${pct >= 0 ? "+" : ""}${pct}%`;
      const targets = [cfg.ttsUrl, cfg.ttsBackup].filter(Boolean);

      for (const base of targets) {
        try {
          // Percobaan 1: POST JSON (standar Vercel Edge-TTS)
          const r1 = await AI.fetchWithTimeout(base, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text, voice, rate: rateStr })
          }, 12000);
          if (r1.ok && /audio|octet/i.test(r1.headers.get("content-type") || "")) {
            return await r1.blob();
          }
          // Percobaan 2: GET Query fallback
          const sep = base.includes("?") ? "&" : "?";
          const qUrl = `${base}${sep}text=${encodeURIComponent(text)}&voice=${encodeURIComponent(voice)}&rate=${encodeURIComponent(rateStr)}`;
          const r2 = await AI.fetchWithTimeout(qUrl, {}, 12000);
          if (r2.ok && /audio|octet/i.test(r2.headers.get("content-type") || "")) {
            return await r2.blob();
          }
        } catch { /* lanjut ke backup */ }
      }
      throw new Error("Server Edge-TTS tidak merespons audio");
    }

    async function playHook(i, btn) {
      if (activeIdx === i) return stopAudio();
      stopAudio();
      const raw = hooks[i]?.text?.trim();
      if (!raw) return toast("Teks hook kosong.");
      const spoken = DB.normalizeTTS(raw);
      const rate = parseFloat(el.rate.value);
      const card = btn.closest(".hk-card");

      if (el.voiceMode.value === "edge_api") {
        try {
          activeIdx = i;
          card.classList.add("speaking");
          btn.classList.add("active");
          btn.textContent = "⏳ Render MP3...";

          const blob = await fetchEdgeAudio(spoken, el.voice.value, rate);
          const url = URL.createObjectURL(blob);
          blobUrls.push(url);

          const au = $("au-" + i);
          const dl = $("dl-" + i);
          au.src = url; au.style.display = "block";
          if (dl) { dl.href = url; dl.download = `hook-${i + 1}.mp3`; dl.style.display = "inline-block"; }
          activeAudio = au;
          btn.textContent = "■ Stop";
          au.onended = stopAudio;
          await au.play();
          toast("Suara Neural Edge-TTS siap + MP3 bisa diunduh!");
          return;
        } catch {
          toast("API Edge-TTS sibuk/CORS — dialihkan ke Browser TTS.");
          stopAudio();
        }
      }

      if (!("speechSynthesis" in window)) return toast("Browser tidak mendukung TTS.");
      const u = new SpeechSynthesisUtterance(spoken);
      u.lang = "id-ID"; u.rate = rate;
      const idV = voices.find(v => /id[-_]ID/i.test(v.lang)) || voices.find(v => /indones/i.test(v.name));
      if (idV) u.voice = idV;
      activeIdx = i;
      card.classList.add("speaking");
      btn.classList.add("active");
      btn.textContent = "■ Stop";
      u.onend = u.onerror = stopAudio;
      speechSynthesis.speak(u);
    }

    function updateMeta(i) {
      const m = DB.scoreHook(hooks[i].text, parseFloat(el.rate.value));
      const bM = $("m-" + i), bS = $("s-" + i);
      if (bM) { bM.className = "hk-meter " + m.cls; bM.textContent = m.label; }
      if (bS) bS.textContent = `Viral ${m.score}/100`;
    }

    function renderAll(res) {
      el.brain.style.display = "block";
      el.brain.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <strong style="font-size:.84rem;color:#67e8f9;">⚡ Penalaran AI: ${res.engine}</strong>
          <span class="hk-chip" style="cursor:default;">Niche: ${res.info.niche.toUpperCase()}</span>
        </div>
        <div class="hk-brain-grid">
          <div class="hk-stat"><span>Target Audiens</span><strong>${res.info.audience}</strong></div>
          <div class="hk-stat"><span>Pemicu Emosi</span><strong>${res.info.emotion}</strong></div>
          <div class="hk-stat"><span>Sudut Pandang</span><strong>${res.info.angle}</strong></div>
        </div>
        ${res.webFact ? `<div style="margin-top:8px;font-size:.74rem;color:#94a3b8;">🌐 <strong>Riset Web:</strong> ${res.webFact}</div>` : ""}
      `;

      const rate = parseFloat(el.rate.value);
      const frag = document.createDocumentFragment();
      el.head.style.display = "flex";
      el.area.innerHTML = "";

      hooks.forEach((item, i) => {
        const m = DB.scoreHook(item.text, rate);
        const card = document.createElement("article");
        card.className = "hk-card";
        card.innerHTML = `
          <div class="hk-card-top">
            <span class="hk-tag">${item.label}</span>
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
      const raw = el.topic.value.trim();
      if (!raw) { toast("Masukkan topik atau ide kasar dulu!"); el.topic.focus(); return; }
      stopAudio();
      blobUrls.forEach(u => URL.revokeObjectURL(u));
      blobUrls = [];

      cfg.aiProvider = el.aiMode ? el.aiMode.value : cfg.aiProvider;
      saveCfg(cfg);

      el.gen.disabled = true;
      el.gen.textContent = "⏳ AI Sedang Menganalisis & Meracik 5 Hook...";
      try {
        const res = await AI.generate(raw, el.niche.value, el.tone.value, cfg);
        hooks = res.hooks;
        renderAll(res);
        toast("5 Hook Psikologis siap pakai!");
        el.brain.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } catch (e) {
        toast("Terjadi kendala, mencoba ulang mode lokal.");
      } finally {
        el.gen.disabled = false;
        el.gen.textContent = "⚡ Buat 5 Hook Psikologis + Skrip";
      }
    }

    // Favorit
    const getFavs = () => { try { return JSON.parse(localStorage.getItem(STORE_FAV) || "[]"); } catch { return []; } };
    function renderFavs() {
      const list = getFavs();
      el.savedSec.style.display = list.length ? "block" : "none";
      el.savedList.innerHTML = "";
      list.forEach((txt, idx) => {
        const row = document.createElement("div");
        row.className = "hk-saved-row";
        const sp = document.createElement("span"); sp.textContent = txt;
        const bx = document.createElement("div"); bx.style.cssText = "display:flex;gap:5px;flex-shrink:0;";
        const cp = document.createElement("button"); cp.className = "hk-chip"; cp.textContent = "Salin";
        cp.onclick = () => { navigator.clipboard?.writeText(txt); toast("Favorit disalin!"); };
        const dl = document.createElement("button"); dl.className = "hk-chip"; dl.textContent = "×";
        dl.onclick = () => { localStorage.setItem(STORE_FAV, JSON.stringify(getFavs().filter((_, k) => k !== idx))); renderFavs(); };
        bx.append(cp, dl); row.append(sp, bx); el.savedList.appendChild(row);
      });
    }

    // Teleprompter
    function openTP(text) {
      el.tpText.textContent = text;
      el.tpText.scrollTop = 0;
      el.tp.classList.add("open");
    }
    el.tpPlay.onclick = () => {
      if (tpTimer) { clearInterval(tpTimer); tpTimer = null; el.tpPlay.textContent = "▶ Mulai Gulir"; return; }
      el.tpPlay.textContent = "⏸ Jeda";
      tpTimer = setInterval(() => { el.tpText.scrollTop += 1; }, 28);
    };
    el.tpClose.onclick = () => {
      if (tpTimer) { clearInterval(tpTimer); tpTimer = null; el.tpPlay.textContent = "▶ Mulai Gulir"; }
      el.tp.classList.remove("open");
    };

    // Events
    el.gen.onclick = runGenerate;
    el.topic.onkeydown = e => { if (e.key === "Enter") runGenerate(); };
    el.rate.oninput = () => {
      el.rateVal.textContent = parseFloat(el.rate.value).toFixed(2) + "x";
      hooks.forEach((_, i) => updateMeta(i));
    };
    $("quickChips").onclick = e => {
      const b = e.target.closest(".hk-chip");
      if (b) { el.topic.value = b.dataset.t; runGenerate(); }
    };
    el.cfgToggle.onclick = () => {
      el.cfgPanel.style.display = el.cfgPanel.style.display === "none" ? "block" : "none";
    };
    el.cfgSave.onclick = () => {
      cfg.ttsUrl = el.cfgTts.value.trim() || DEFAULT_CFG.ttsUrl;
      cfg.aiKey = el.cfgKey.value.trim();
      cfg.useWeb = el.cfgWeb.checked;
      saveCfg(cfg);
      el.cfgPanel.style.display = "none";
      toast("Konfigurasi API TTS & AI tersimpan!");
    };
    el.area.onclick = e => {
      const b = e.target.closest("[data-a]");
      if (!b) return;
      const i = +b.dataset.i, a = b.dataset.a, it = hooks[i];
      if (!it) return;
      if (a === "play") playHook(i, b);
      else if (a === "script") $("sc-" + i).classList.toggle("open");
      else if (a === "tp") openTP(it.script || it.text);
      else if (a === "copy") { navigator.clipboard?.writeText(it.text); toast("Hook disalin!"); }
      else if (a === "studio") window.open(`${cfg.ttsStudio}?text=${encodeURIComponent(it.text)}`, "_blank");
      else if (a === "save") {
        const list = getFavs();
        if (list.includes(it.text)) return toast("Sudah ada di favorit.");
        list.unshift(it.text);
        localStorage.setItem(STORE_FAV, JSON.stringify(list.slice(0, 25)));
        renderFavs(); toast("Tersimpan ke favorit!");
      }
    };
    el.clearSaved.onclick = () => { localStorage.removeItem(STORE_FAV); renderFavs(); toast("Favorit dibersihkan."); };
    renderFavs();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
