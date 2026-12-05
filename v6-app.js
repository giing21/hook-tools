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
    const GS = window.GS || {};
    try {
      const { KB, VR, NET, UI, OPT, ENG, RN, AU, CTX } = GS;
      const genBtn = $("generateBtn");
      if (!KB || !VR || !NET || !UI || !RN || !AU || !CTX || !genBtn) {
        GS._err = true;
        return setSt("err", "Status modul: komponen v6 belum lengkap");
      }
      if (OPT && OPT.injectCSS) OPT.injectCSS();
      AU.initVoices();

      let pref = { platform: "tiktok", mode: "smart", beat: "tegas", ...load("giing_hk_pref", {}) };
      let hooks = [], lastInfo = null, busy = false, cdUntil = 0, cdT = null;

      const getRate = () => parseFloat($("rateRange")?.value || "1.1");
      const getFav = () => load("giing_hk_fav", []);

      const ui = UI.boot(
        pref,
        p => {
          pref.platform = p; save("giing_hk_pref", pref);
          hooks.forEach((_, i) => RN.updateMeta(i, hooks, getRate(), lastInfo, pref.platform));
          if (lastInfo && ENG) ENG.renderPinned(ui.brain, lastInfo, pref.platform);
        },
        t => {
          const inp = $("topicInput");
          if (inp) { inp.value = t; inp.dispatchEvent(new Event("input")); runGen(); }
        }
      );

      // Upgrade #topicInput menjadi textarea 1200 karakter SETELAH UI.boot
      const topicEl = CTX.upgradeInput();

      if (ENG) ENG.mountBeatUI(pref.beat, b => {
        pref.beat = b; save("giing_hk_pref", pref); UI.toast("Jeda intonasi diubah!");
      });

      const el = {
        topic: topicEl || $("topicInput"), niche: $("nicheSelect"), tone: $("toneSelect"),
        mode: $("aiModeSelect"), vMode: $("voiceMode"), voice: $("edgeVoiceSelect"),
        rate: $("rateRange"), rVal: $("rateVal"), gen: genBtn
      };
      if (el.mode) el.mode.value = pref.mode === "local" ? "local" : "smart";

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
        const key = topic.slice(0, 60).toLowerCase();
        const l = load("giing_hk_hist", []).filter(x => x.topic.slice(0, 60).toLowerCase() !== key);
        l.unshift({ topic, hook, score }); save("giing_hk_hist", l.slice(0, 12)); drawHist();
      };
      if ($("hkClrH")) $("hkClrH").onclick = () => {
        localStorage.removeItem("giing_hk_hist"); drawHist(); UI.toast("Riwayat dibersihkan.");
      };

      const onEdit = (i, txt) => AU.syncEdit(i, txt, {
        hooks, rate: getRate(), info: lastInfo, plat: pref.platform, area: ui.area, favs: getFav()
      });

      const startCD = () => {
        cdUntil = Date.now() + NET.COOLDOWN * 1000; clearInterval(cdT);
        cdT = setInterval(() => {
          const l = Math.ceil((cdUntil - Date.now()) / 1000);
          if (l <= 0) { clearInterval(cdT); el.gen.disabled = false; el.gen.textContent = "⚡ Buat 5 Hook & Variasi Caption"; }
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
        AU.stop(); AU.clearBlobs();
        el.gen.disabled = true; el.gen.textContent = "⏳ Menganalisis Konteks & Meracik 5 Variasi...";
        try {
          const res = await NET.generate(chk.text, el.niche?.value || "umum", el.tone?.value || "santai", pref.platform, pref.mode, hp);
          if (res.blocked) return UI.toast(res.error);
          hooks = res.hooks; lastInfo = res.info;
          RN.renderAll(res, ui, hooks, { rate: getRate(), plat: pref.platform, favList: getFav(), onEdit });
          if (!res.fromCache && pref.mode !== "local") { NET.useQuota(); syncQuota(); }
          const top = VR.predict(hooks[0].text, getRate(), res.info, pref.platform).score;
          pushHist(chk.text, hooks[0].text, top);
          UI.toast(`5 Variasi siap (${res.elapsed}) • Skor ${top}/100!`);
          ui.brain.scrollIntoView({ behavior: "smooth", block: "start" });
          cdOn = true; startCD();
        } catch {
          UI.toast("Terjadi kendala sementara, silakan coba lagi.");
        } finally {
          busy = false;
          if (!cdOn) { el.gen.disabled = false; el.gen.textContent = "⚡ Buat 5 Hook & Variasi Caption"; }
        }
      }

      el.gen.textContent = "⚡ Buat 5 Hook & Variasi Caption";
      el.gen.onclick = runGen;
      if (el.topic) el.topic.onkeydown = e => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") runGen(); };
      if (el.rate) el.rate.oninput = () => {
        if (el.rVal) el.rVal.textContent = getRate().toFixed(2) + "x";
        hooks.forEach((_, i) => RN.updateMeta(i, hooks, getRate(), lastInfo, pref.platform));
      };
      if ($("quickChips")) $("quickChips").onclick = e => {
        const b = e.target.closest(".hk-chip");
        if (b && el.topic) {
          el.topic.value = b.dataset.t;
          el.topic.dispatchEvent(new Event("input"));
          runGen();
        }
      };

      ui.area.onclick = e => {
        const b = e.target.closest("[data-a]"); if (!b) return;
        const i = +b.dataset.i, a = b.dataset.a, it = hooks[i]; if (!it) return;
        if (a === "play") AU.play(i, b, { hooks, rate: getRate(), vMode: el.vMode?.value, voice: el.voice?.value || "id-ID-ArdiNeural", beat: pref.beat });
        else if (a === "safe" && OPT) {
          const r = OPT.sanitize(it.text, pref.platform);
          if ($("ed-" + i)) $("ed-" + i).value = r.text;
          onEdit(i, r.text); UI.toast("🛡 Diamankan & skrip disinkronkan!");
        }
        else if (a === "boost" && OPT) {
          const r = OPT.boost(it.text, getRate(), lastInfo, pref.platform);
          if (!r.changed) return UI.toast(`✨ Hook sudah optimal (${r.after}/100)!`);
          if ($("ed-" + i)) $("ed-" + i).value = r.text;
          onEdit(i, r.text);
          const df = r.after - r.before;
          UI.toast(`✨ Dipertajam: ${r.before} → ${r.after}/100 (${df >= 0 ? "+" + df : df})`);
        }
        else if (a === "srt") AU.downloadSRT(i, it.text, getRate());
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
      GS._err = true;
      setSt("err", "Err: " + String(err && err.message || "init").slice(0, 40));
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
// === AKHIR FILE ===
          
