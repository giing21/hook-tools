(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const load = (k, fb) => { try { return JSON.parse(localStorage.getItem(k) || "null") ?? fb; } catch { return fb; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  function init() {
    const { KB, VR, NET, UI, OPT, ENG } = window.GS || {};
    const genBtn = $("generateBtn");
    if (!KB || !VR || !NET || !UI || !genBtn) {
      if ($("hkDot")) $("hkDot").className = "hk-dot err";
      if ($("hkStatusTxt")) $("hkStatusTxt").textContent = "Layanan sedang sinkronisasi, silakan refresh.";
      return;
    }
    if (OPT) OPT.injectCSS();

    let pref = { platform: "tiktok", mode: "smart", beat: "tegas", ...load("giing_hk_pref", {}) };
    let hooks = [], lastInfo = null, activeAu = null, activeIdx = null, voices = [], blobs = [];
    let busy = false, cdUntil = 0, cdT = null;

    const ui = UI.boot(
      pref,
      p => {
        pref.platform = p; save("giing_hk_pref", pref);
        hooks.forEach((_, i) => updateMeta(i));
        if (lastInfo && ENG) ENG.renderPinned(ui.brain, lastInfo, pref.platform);
      },
      t => { if ($("topicInput")) { $("topicInput").value = t; runGen(); } }
    );
    if (ENG) ENG.mountBeatUI(pref.beat, b => { pref.beat = b; save("giing_hk_pref", pref); UI.toast("Jeda intonasi diubah!"); });

    const el = {
      topic: $("topicInput"), niche: $("nicheSelect"), tone: $("toneSelect"),
      mode: $("aiModeSelect"), vMode: $("voiceMode"), voice: $("edgeVoiceSelect"),
      rate: $("rateRange"), rVal: $("rateVal"), gen: genBtn
    };
    if (el.mode) el.mode.value = pref.mode === "local" ? "local" : "smart";

    const loadV = () => { if ("speechSynthesis" in window) voices = speechSynthesis.getVoices(); };
    loadV(); if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = loadV;

    const syncQuota = () => UI.refreshQuota(Math.max(0, NET.DAILY_LIMIT - NET.getQuota().u), NET.DAILY_LIMIT);
    syncQuota();
    if ($("hkDot")) $("hkDot").className = "hk-dot ok";
    if ($("hkStatusTxt")) $("hkStatusTxt").textContent = "Studio Siap Digunakan";

    const getFav = () => load("giing_hk_fav", []);
    const syncStars = () => {
      const set = new Set(getFav());
      hooks.forEach((h, i) => {
        const b = ui.area.querySelector(`button[data-a="save"][data-i="${i}"]`);
        if (!b) return;
        const on = set.has(h.text.trim());
        b.classList.toggle("saved", on);
        b.textContent = on ? "★ Tersimpan" : "★ Simpan";
      });
    };
    const renderFav = () => {
      const list = getFav();
      ui.favBox.style.display = list.length ? "block" : "none";
      ui.favN.textContent = list.length; ui.favL.innerHTML = "";
      list.forEach((txt, idx) => {
        const row = document.createElement("div"); row.className = "hk-saved-row";
        const sp = document.createElement("span"); sp.textContent = txt;
        const bx = document.createElement("div"); bx.style.cssText = "display:flex;gap:5px;flex-shrink:0;";
        const b1 = document.createElement("button"); b1.className = "hk-chip"; b1.textContent = "🎥"; b1.onclick = () => UI.openTP(txt);
        const b2 = document.createElement("button"); b2.className = "hk-chip"; b2.textContent = "Salin"; b2.onclick = () => UI.copyText(txt, "Favorit disalin!");
        const b3 = document.createElement("button"); b3.className = "hk-chip"; b3.textContent = "×"; b3.onclick = () => { save("giing_hk_fav", getFav().filter((_, k) => k !== idx)); renderFav(); syncStars(); };
        bx.append(b1, b2, b3); row.append(sp, bx); ui.favL.appendChild(row);
      });
    };
    ui.favClr.onclick = () => { localStorage.removeItem("giing_hk_fav"); renderFav(); syncStars(); UI.toast("Favorit dibersihkan."); };

    const renderHist = () => UI.renderHist(load("giing_hk_hist", []));
    const pushHist = (topic, hook, score) => {
      const l = load("giing_hk_hist", []).filter(x => x.topic.toLowerCase() !== topic.toLowerCase());
      l.unshift({ topic, hook, score }); save("giing_hk_hist", l.slice(0, 12)); renderHist();
    };
    if ($("hkClrH")) $("hkClrH").onclick = () => { localStorage.removeItem("giing_hk_hist"); renderHist(); UI.toast("Riwayat dibersihkan."); };

    const stopAu = () => {
      if (ENG) ENG.stop(); else if ("speechSynthesis" in window) speechSynthesis.cancel();
      if (activeAu) { activeAu.pause(); activeAu = null; }
      document.querySelectorAll(".hk-card.speaking").forEach(c => c.classList.remove("speaking"));
      document.querySelectorAll(".hk-btn-play.active").forEach(b => { b.classList.remove("active"); b.textContent = "▶ Putar"; });
      activeIdx = null;
    };

    // Sinkronkan Skrip + hapus MP3 lama setiap kali hook diedit/dipertajam/diamankan
    const syncHookEdit = (i, newText) => {
      const it = hooks[i]; if (!it) return;
      it.text = newText;
      if (it.script) {
        it.script = it.script.replace(/(\[HOOK[^\]]*\]\n)[^\n]+/i, "$1" + newText);
        if ($("sc-" + i)) $("sc-" + i).textContent = it.script;
      }
      const au = $("au-" + i), dl = $("dl-" + i);
      if (au && au.src) { if (activeIdx === i) stopAu(); au.removeAttribute("src"); au.style.display = "none"; }
      if (dl) dl.style.display = "none";
      updateMeta(i); syncStars();
    };

    async function play(i, btn) {
      if (activeIdx === i) return stopAu();
      stopAu();
      const raw = hooks[i]?.text?.trim(); if (!raw) return UI.toast("Teks kosong.");
      const baseSpoken = VR.normTTS(raw), rate = parseFloat(el.rate?.value || "1.1"), card = btn.closest(".hk-card");

      if (el.vMode?.value === "studio") {
        let blob = null;
        try {
          activeIdx = i; card?.classList.add("speaking"); btn.classList.add("active"); btn.textContent = "⏳ Memproses...";
          const paced = ENG ? ENG.formatStudio(baseSpoken, pref.beat) : baseSpoken;
          blob = await NET.fetchAudio(paced, el.voice?.value || "id-ID-ArdiNeural", rate);
        } catch {
          UI.toast("Audio studio sibuk, dialihkan ke suara standar."); stopAu();
        }
        if (blob) {
          const url = URL.createObjectURL(blob); blobs.push(url);
          const au = $("au-" + i), dl = $("dl-" + i);
          if (dl) { dl.href = url; dl.download = `hook-${i + 1}.mp3`; dl.style.display = "inline-block"; }
          if (au) {
            au.src = url; au.style.display = "block"; activeAu = au; au.onended = stopAu;
            try {
              await au.play();
              btn.textContent = "■ Stop"; UI.toast("Audio HD berjeda siap + MP3!");
            } catch {
              // Autoplay diblokir browser HP — player & MP3 tetap tampil!
              card?.classList.remove("speaking"); btn.classList.remove("active"); btn.textContent = "▶ Putar"; activeIdx = null;
              UI.toast("MP3 siap! Tekan ▶ pada pemutar audio di bawah.");
            }
          }
          return;
        }
      }
      if (!("speechSynthesis" in window)) return UI.toast("Browser tidak mendukung pemutar suara.");
      const v = voices.find(x => /id[-_]ID/i.test(x.lang)) || voices.find(x => /indones/i.test(x.name));
      activeIdx = i; card?.classList.add("speaking"); btn.classList.add("active"); btn.textContent = "■ Stop";
      if (ENG) ENG.speakRhythm(baseSpoken, rate, v, pref.beat, stopAu);
      else { const u = new SpeechSynthesisUtterance(baseSpoken); u.lang = "id-ID"; u.rate = rate; if (v) u.voice = v; u.onend = u.onerror = stopAu; speechSynthesis.speak(u); }
    }

    const updateRadar = i => {
      const box = $("rd-" + i); if (!box || !OPT || !hooks[i]) return;
      const hits = OPT.scan(hooks[i].text, pref.platform);
      if (!hits.length) { box.classList.remove("on"); box.innerHTML = ""; return; }
      const h = hits[0]; box.classList.add("on");
      box.innerHTML = `<span>🛡 <b>Radar Safe-Word:</b> "${UI.esc(h.bad)}" (${UI.esc(h.reason)})</span><button type="button" class="hk-radar-btn" data-a="safe" data-i="${i}">🛡 Amankan 1-Klik</button>`;
    };

    const updateMeta = i => {
      const m = VR.predict(hooks[i].text, parseFloat(el.rate?.value || "1.1"), lastInfo, pref.platform);
      if ($("m-" + i)) { $("m-" + i).className = "hk-meter " + m.cls; $("m-" + i).textContent = m.label; }
      if ($("s-" + i)) $("s-" + i).textContent = `Viral ${m.score}/100`;
      if ($("vp-" + i)) $("vp-" + i).innerHTML = `<span>📈 Retensi: <b>Dtk1 ${m.ret.d1}%</b> → <b>Dtk2 ${m.ret.d2}%</b> → <b>Dtk3 ${m.ret.d3}%</b></span><div class="hk-vb"><i style="width:${m.score}%"></i></div>`;
      updateRadar(i);
    };

    function renderAll(res) {
      lastInfo = res.info;
      const tags = res.hashtags || [];
      ui.brain.style.display = "block";
      ui.brain.innerHTML =
        `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;"><strong style="font-size:.8rem;color:#67e8f9;">⚡ ${UI.esc(res.engine)} (${UI.esc(res.elapsed)})</strong><span class="hk-chip" style="cursor:default;">${UI.esc(res.info.platform.name)} • ${UI.esc(res.info.niche.toUpperCase())}</span></div>` +
        (res.info.intentSummary ? `<div style="margin-top:6px;font-size:.76rem;color:#e2e8f0;">🎯 <b>Fokus Konten:</b> ${UI.esc(res.info.intentSummary)}</div>` : "") +
        `<div class="hk-brain-grid"><div class="hk-stat"><span>Target Audiens</span><strong>${UI.esc(res.info.audience)}</strong></div><div class="hk-stat"><span>Pemicu Emosi</span><strong>${UI.esc(res.info.emotion)}</strong></div><div class="hk-stat"><span>Sudut Pandang</span><strong>${UI.esc(res.info.angle)}</strong></div></div>` +
        (tags.length ? `<div class="hk-tgw">${tags.map(t => `<span class="hk-tgp">${UI.esc(t)}</span>`).join("")}<button type="button" id="hkCpTag" class="hk-chip" style="padding:2px 9px;font-size:.7rem;">Salin Hashtag</button></div>` : "");
      if ($("hkCpTag")) $("hkCpTag").onclick = () => UI.copyText(tags.join(" "), "Hashtag disalin!");
      if (ENG) ENG.renderPinned(ui.brain, res.info, pref.platform);

      const rate = parseFloat(el.rate?.value || "1.1"), favSet = new Set(getFav()), frag = document.createDocumentFragment();
      ui.head.style.display = "flex"; ui.area.innerHTML = "";
      hooks.forEach((it, i) => {
        const m = VR.predict(it.text, rate, lastInfo, pref.platform), on = favSet.has(it.text.trim());
        const c = document.createElement("div"); c.className = "hk-card"; c.style.contentVisibility = "visible";
        c.innerHTML =
          `<div class="hk-card-top"><span class="hk-tag">${UI.esc(it.label)}</span><div style="display:flex;gap:5px;flex-wrap:wrap;"><span class="hk-score" id="s-${i}">Viral ${m.score}/100</span><span class="hk-meter ${m.cls}" id="m-${i}">${m.label}</span></div></div>` +
          `<div class="hk-vp" id="vp-${i}"><span>📈 Retensi: <b>Dtk1 ${m.ret.d1}%</b> → <b>Dtk2 ${m.ret.d2}%</b> → <b>Dtk3 ${m.ret.d3}%</b></span><div class="hk-vb"><i style="width:${m.score}%"></i></div></div>` +
          `<div class="hk-radar" id="rd-${i}"></div><textarea class="hk-editor" id="ed-${i}"></textarea>` +
          `<div class="hk-cue"><strong>Intonasi:</strong> ${UI.esc(it.intonation)}<br><strong>Visual 3 Detik:</strong> ${UI.esc(it.visual)}</div>` +
          `<div class="hk-script-box" id="sc-${i}"></div>` +
          `<div class="hk-acts"><button type="button" class="hk-btn hk-btn-play" data-a="play" data-i="${i}">▶ Putar</button><button type="button" class="hk-btn hk-btn-boost" data-a="boost" data-i="${i}">✨ Pertajam</button><a class="hk-btn hk-btn-dl" id="dl-${i}">⬇ MP3</a><button type="button" class="hk-btn" data-a="srt" data-i="${i}">⬇ SRT</button><button type="button" class="hk-btn" data-a="script" data-i="${i}">📄 Skrip</button><button type="button" class="hk-btn" data-a="tp" data-i="${i}">🎥 Prompter</button><button type="button" class="hk-btn" data-a="copy" data-i="${i}">Salin</button><button type="button" class="hk-btn" data-a="studio" data-i="${i}">Studio TTS ↗</button><button type="button" class="hk-btn${on ? " saved" : ""}" data-a="save" data-i="${i}">${on ? "★ Tersimpan" : "★ Simpan"}</button></div>` +
          `<audio class="hk-audio" id="au-${i}" controls></audio>`;
        const ed = c.querySelector("#ed-" + i); ed.value = it.text;
        ed.oninput = () => syncHookEdit(i, ed.value);
        c.querySelector("#sc-" + i).textContent = it.script;
        frag.appendChild(c);
      });
      ui.area.appendChild(frag);
      hooks.forEach((_, i) => updateRadar(i));
    }

    const startCD = () => {
      cdUntil = Date.now() + NET.COOLDOWN * 1000; clearInterval(cdT);
      cdT = setInterval(() => {
        const l = Math.ceil((cdUntil - Date.now()) / 1000);
        if (l <= 0) { clearInterval(cdT); el.gen.disabled = false; el.gen.textContent = "⚡ Buat 5 Hook Psikologis + Skrip"; }
        else { el.gen.disabled = true; el.gen.textContent = `🛡️ Anti-Spam • Tunggu ${l} detik...`; }
      }, 300);
    };

    async function runGen() {
      if (busy) return;
      const l = Math.ceil((cdUntil - Date.now()) / 1000); if (l > 0) return UI.toast(`Tunggu ${l} detik lagi.`);
      const hp = $("hkHpIn")?.value || ""; if (hp) return UI.toast("Permintaan ditolak.");
      const chk = NET.validate(el.topic?.value); if (chk.err) { UI.toast(chk.err); el.topic?.focus(); return; }

      pref.mode = el.mode?.value || "smart"; save("giing_hk_pref", pref);
      if (pref.mode !== "local" && NET.getQuota().u >= NET.DAILY_LIMIT) {
        return UI.toast(`Kuota Mode Cerdas habis (${NET.DAILY_LIMIT}/${NET.DAILY_LIMIT}). Pilih Mode Ringan.`);
      }
      // Batasi ukuran cache memori browser
      if (NET._cache && NET._cache.size > 25) NET._cache.clear();

      busy = true; let cdStarted = false;
      stopAu(); blobs.forEach(u => URL.revokeObjectURL(u)); blobs = [];
      el.gen.disabled = true; el.gen.textContent = "⏳ Meracik 5 Hook & Skrip...";
      try {
        const res = await NET.generate(chk.text, el.niche?.value || "umum", el.tone?.value || "santai", pref.platform, pref.mode, hp);
        if (res.blocked) return UI.toast(res.error);
        hooks = res.hooks; renderAll(res);
        if (!res.fromCache && pref.mode !== "local") { NET.useQuota(); syncQuota(); }
        const top = VR.predict(hooks[0].text, parseFloat(el.rate?.value || "1.1"), res.info, pref.platform).score;
        pushHist(chk.text, hooks[0].text, top);
        UI.toast(`5 Hook + Pinned Comment siap (${res.elapsed})!`);
        ui.brain.scrollIntoView({ behavior: "smooth", block: "start" });
        cdStarted = true; startCD();
      } catch {
        UI.toast("Terjadi kendala sementara, silakan coba lagi.");
      } finally {
        busy = false;
        if (!cdStarted) { el.gen.disabled = false; el.gen.textContent = "⚡ Buat 5 Hook Psikologis + Skrip"; }
      }
    }

    el.gen.onclick = runGen;
    if (el.topic) el.topic.onkeydown = e => { if (e.key === "Enter") runGen(); };
    if (el.rate) el.rate.oninput = () => { if (el.rVal) el.rVal.textContent = parseFloat(el.rate.value).toFixed(2) + "x"; hooks.forEach((_, i) => updateMeta(i)); };
    if ($("quickChips")) $("quickChips").onclick = e => { const b = e.target.closest(".hk-chip"); if (b && el.topic) { el.topic.value = b.dataset.t; runGen(); } };
    ui.area.onclick = e => {
      const b = e.target.closest("[data-a]"); if (!b) return;
      const i = +b.dataset.i, a = b.dataset.a, it = hooks[i]; if (!it) return;
      if (a === "play") play(i, b);
      else if (a === "safe" && OPT) {
        const res = OPT.sanitize(it.text, pref.platform);
        if ($("ed-" + i)) $("ed-" + i).value = res.text;
        syncHookEdit(i, res.text); UI.toast("🛡 Diamankan & skrip disinkronkan!");
      }
      else if (a === "boost" && OPT) {
        const r = OPT.boost(it.text, parseFloat(el.rate?.value || "1.1"), lastInfo, pref.platform);
        if (!r.changed) return UI.toast(`✨ Hook sudah optimal (${r.after}/100)!`);
        if ($("ed-" + i)) $("ed-" + i).value = r.text;
        syncHookEdit(i, r.text);
        const diff = r.after - r.before;
        UI.toast(`✨ Dipertajam: ${r.before} → ${r.after}/100 (${diff >= 0 ? "+" + diff : diff})`);
      }
      else if (a === "srt") {
        const u = URL.createObjectURL(new Blob([VR.toSRT(it.text, parseFloat(el.rate?.value || "1.1"))], { type: "text/plain;charset=utf-8" }));
        const aEl = document.createElement("a"); aEl.href = u; aEl.download = `subtitle-hook-${i + 1}.srt`; aEl.click();
        setTimeout(() => URL.revokeObjectURL(u), 2000); UI.toast("File .SRT siap ke CapCut!");
      }
      else if (a === "script") $("sc-" + i)?.classList.toggle("open");
      else if (a === "tp") UI.openTP(it.script || it.text);
      else if (a === "copy") UI.copyText(it.text, "Hook disalin!");
      else if (a === "studio") window.open(`${NET.STUDIO_URL}?text=${encodeURIComponent(ENG ? ENG.formatStudio(it.text, pref.beat) : it.text)}`, "_blank");
      else if (a === "save") {
        let l = getFav(); const tx = it.text.trim();
        if (l.includes(tx)) { l = l.filter(x => x !== tx); UI.toast("Dihapus dari favorit."); }
        else { l.unshift(tx); UI.toast("Disimpan ke ★ Favorit!"); }
        save("giing_hk_fav", l.slice(0, 30)); renderFav(); syncStars();
      }
    };
    renderFav(); renderHist();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
// === AKHIR FILE ===
