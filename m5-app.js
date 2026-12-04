(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const load = (k, fb) => { try { return JSON.parse(localStorage.getItem(k) || "null") ?? fb; } catch { return fb; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const setSt = (cls, msg) => {
    if ($("hkDot")) $("hkDot").className = "hk-dot " + cls;
    if ($("hkStatusTxt")) $("hkStatusTxt").textContent = msg;
  };

  function init() {
    try {
      const GS = window.GS || {};
      const { KB, VR, NET, UI, OPT, ENG, RN } = GS;
      const genBtn = $("generateBtn");
      if (!KB || !VR || !NET || !UI || !RN || !genBtn) {
        const miss = [];
        if (!KB) miss.push("M1"); if (!VR) miss.push("M2");
        if (!NET) miss.push("M3"); if (!UI) miss.push("M4");
        if (!RN) miss.push("M5R");
        return setSt("err", "Modul belum lengkap (" + miss.join(",") + ")");
      }
      if (OPT && OPT.injectCSS) OPT.injectCSS();

      let pref = { platform: "tiktok", mode: "smart", beat: "tegas", ...load("giing_hk_pref", {}) };
      let hooks = [], lastInfo = null, activeAu = null, activeIdx = null, voices = [], blobs = [];
      let busy = false, cdUntil = 0, cdT = null;

      const getRate = () => parseFloat($("rateRange")?.value || "1.1");
      const getFav = () => load("giing_hk_fav", []);

      const ui = UI.boot(
        pref,
        p => {
          pref.platform = p; save("giing_hk_pref", pref);
          hooks.forEach((_, i) => RN.updateMeta(i, hooks, getRate(), lastInfo, pref.platform));
          if (lastInfo && ENG) ENG.renderPinned(ui.brain, lastInfo, pref.platform, UI.toast.bind(UI));
        },
        t => { if ($("topicInput")) { $("topicInput").value = t; runGen(); } }
      );
      if (ENG) ENG.mountBeatUI(pref.beat, b => {
        pref.beat = b; save("giing_hk_pref", pref); UI.toast("Jeda intonasi diubah!");
      });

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

      const drawFav = () => RN.renderFav(ui, getFav(), idx => {
        save("giing_hk_fav", getFav().filter((_, k) => k !== idx));
        drawFav(); RN.syncStars(ui.area, hooks, getFav());
      });
      ui.favClr.onclick = () => {
        localStorage.removeItem("giing_hk_fav"); drawFav();
        RN.syncStars(ui.area, hooks, getFav()); UI.toast("Favorit dibersihkan.");
      };

      const drawHist = () => UI.renderHist(load("giing_hk_hist", []));
      const pushHist = (topic, hook, score) => {
        const l = load("giing_hk_hist", []).filter(x => x.topic.toLowerCase() !== topic.toLowerCase());
        l.unshift({ topic, hook, score }); save("giing_hk_hist", l.slice(0, 12)); drawHist();
      };
      if ($("hkClrH")) $("hkClrH").onclick = () => {
        localStorage.removeItem("giing_hk_hist"); drawHist(); UI.toast("Riwayat dibersihkan.");
      };

      const stopAu = () => {
        if (ENG) ENG.stop(); else if ("speechSynthesis" in window) speechSynthesis.cancel();
        if (activeAu) { activeAu.pause(); activeAu = null; }
        document.querySelectorAll(".hk-card.speaking").forEach(c => c.classList.remove("speaking"));
        document.querySelectorAll(".hk-btn-play.active").forEach(b => {
          b.classList.remove("active"); b.textContent = "▶ Putar";
        });
        activeIdx = null;
      };

      const syncEdit = (i, newText) => {
        const it = hooks[i]; if (!it) return;
        it.text = newText;
        if (it.script) {
          it.script = it.script.replace(/(\[HOOK[^\]]*\]\n)[^\n]+/i, "$1" + newText);
          if ($("sc-" + i)) $("sc-" + i).textContent = it.script;
        }
        const au = $("au-" + i), dl = $("dl-" + i);
        if (au && au.src) { if (activeIdx === i) stopAu(); au.removeAttribute("src"); au.style.display = "none"; }
        if (dl) dl.style.display = "none";
        RN.updateMeta(i, hooks, getRate(), lastInfo, pref.platform);
        RN.syncStars(ui.area, hooks, getFav());
      };

      async function play(i, btn) {
        if (activeIdx === i) return stopAu();
        stopAu();
        const raw = hooks[i]?.text?.trim(); if (!raw) return UI.toast("Teks kosong.");
        const spoken = VR.normTTS(raw), rate = getRate(), card = btn.closest(".hk-card");

        if (el.vMode?.value === "studio") {
          let blob = null;
          try {
            activeIdx = i; card?.classList.add("speaking");
            btn.classList.add("active"); btn.textContent = "⏳ Memproses...";
            const paced = ENG ? ENG.formatStudio(spoken, pref.beat) : spoken;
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
                await au.play(); btn.textContent = "■ Stop"; UI.toast("Audio HD siap + MP3!");
              } catch {
                card?.classList.remove("speaking"); btn.classList.remove("active");
                btn.textContent = "▶ Putar"; activeIdx = null;
                UI.toast("MP3 siap! Tekan ▶ di pemutar bawah.");
              }
            }
            return;
          }
        }
        if (!("speechSynthesis" in window)) return UI.toast("Browser tidak mendukung suara.");
        const v = voices.find(x => /id[-_]ID/i.test(x.lang)) || voices.find(x => /indones/i.test(x.name));
        activeIdx = i; card?.classList.add("speaking"); btn.classList.add("active"); btn.textContent = "■ Stop";
        if (ENG) ENG.speakRhythm(spoken, rate, v, pref.beat, stopAu);
        else {
          const u = new SpeechSynthesisUtterance(spoken); u.lang = "id-ID"; u.rate = rate;
          if (v) u.voice = v; u.onend = u.onerror = stopAu; speechSynthesis.speak(u);
        }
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
          return UI.toast(`Kuota habis (${NET.DAILY_LIMIT}/${NET.DAILY_LIMIT}). Pilih Mode Ringan.`);
        }
        if (NET._cache && NET._cache.size > 25) NET._cache.clear();

        busy = true; let cdOn = false;
        stopAu(); blobs.forEach(u => URL.revokeObjectURL(u)); blobs = [];
        el.gen.disabled = true; el.gen.textContent = "⏳ Meracik 5 Hook & Skrip...";
        try {
          const res = await NET.generate(chk.text, el.niche?.value || "umum", el.tone?.value || "santai", pref.platform, pref.mode, hp);
          if (res.blocked) return UI.toast(res.error);
          hooks = res.hooks; lastInfo = res.info;
          RN.renderAll(res, ui, hooks, { rate: getRate(), plat: pref.platform, favList: getFav(), onEdit: syncEdit });
          if (!res.fromCache && pref.mode !== "local") { NET.useQuota(); syncQuota(); }
          const top = VR.predict(hooks[0].text, getRate(), res.info, pref.platform).score;
          pushHist(chk.text, hooks[0].text, top);
          UI.toast(`5 Hook siap (${res.elapsed}) • Skor ${top}/100!`);
          ui.brain.scrollIntoView({ behavior: "smooth", block: "start" });
          cdOn = true; startCD();
        } catch {
          UI.toast("Terjadi kendala sementara, silakan coba lagi.");
        } finally {
          busy = false;
          if (!cdOn) { el.gen.disabled = false; el.gen.textContent = "⚡ Buat 5 Hook Psikologis + Skrip"; }
        }
      }

      el.gen.onclick = runGen;
      if (el.topic) el.topic.onkeydown = e => { if (e.key === "Enter") runGen(); };
      if (el.rate) el.rate.oninput = () => {
        if (el.rVal) el.rVal.textContent = getRate().toFixed(2) + "x";
        hooks.forEach((_, i) => RN.updateMeta(i, hooks, getRate(), lastInfo, pref.platform));
      };
      if ($("quickChips")) $("quickChips").onclick = e => {
        const b = e.target.closest(".hk-chip");
        if (b && el.topic) { el.topic.value = b.dataset.t; runGen(); }
      };

      ui.area.onclick = e => {
        const b = e.target.closest("[data-a]"); if (!b) return;
        const i = +b.dataset.i, a = b.dataset.a, it = hooks[i]; if (!it) return;
        if (a === "play") play(i, b);
        else if (a === "safe" && OPT) {
          const r = OPT.sanitize(it.text, pref.platform);
          if ($("ed-" + i)) $("ed-" + i).value = r.text;
          syncEdit(i, r.text); UI.toast("🛡 Diamankan & skrip disinkronkan!");
        }
        else if (a === "boost" && OPT) {
          const r = OPT.boost(it.text, getRate(), lastInfo, pref.platform);
          if (!r.changed) return UI.toast(`✨ Hook sudah optimal (${r.after}/100)!`);
          if ($("ed-" + i)) $("ed-" + i).value = r.text;
          syncEdit(i, r.text);
          const df = r.after - r.before;
          UI.toast(`✨ Dipertajam: ${r.before} → ${r.after}/100 (${df >= 0 ? "+" + df : df})`);
        }
        else if (a === "srt") {
          const u = URL.createObjectURL(new Blob([VR.toSRT(it.text, getRate())], { type: "text/plain;charset=utf-8" }));
          const aEl = document.createElement("a"); aEl.href = u; aEl.download = `subtitle-hook-${i + 1}.srt`;
          aEl.click(); setTimeout(() => URL.revokeObjectURL(u), 2000);
          UI.toast("File .SRT siap ke CapCut!");
        }
        else if (a === "script") $("sc-" + i)?.classList.toggle("open");
        else if (a === "tp") UI.openTP(it.script || it.text);
        else if (a === "copy") RN.safeCopy(it.text, "Hook disalin!");
        else if (a === "studio") {
          const t = ENG ? ENG.formatStudio(it.text, pref.beat) : it.text;
          window.open(`${NET.STUDIO_URL}?text=${encodeURIComponent(t)}`, "_blank");
        }
        else if (a === "save") {
          let l = getFav(); const tx = it.text.trim();
          if (l.includes(tx)) { l = l.filter(x => x !== tx); UI.toast("Dihapus dari favorit."); }
          else { l.unshift(tx); UI.toast("Disimpan ke ★ Favorit!"); }
          save("giing_hk_fav", l.slice(0, 30)); drawFav(); RN.syncStars(ui.area, hooks, getFav());
        }
      };

      drawFav(); drawHist();
      GS._ready = true;
      setSt("ok", "Studio Siap Digunakan");
    } catch (err) {
      setSt("err", "Kendala init: " + (err && err.message ? err.message : "unknown"));
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
// === AKHIR FILE ===
