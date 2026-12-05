(() => {
  "use strict";
  const GS = (window.GS = window.GS || {});
  const store = new Map();
  const cKey = k => `${k}|v:${GS.VLT?.activeProfile?.().id || "off"}|r:${GS.REH?.active ? 1 : 0}`;
  const clone = o => JSON.parse(JSON.stringify(o));

  GS.NET = {
    DAILY_LIMIT: 10, COOLDOWN: 10, _skipQ: false,
    API: ["https://", "api-giing", ".vercel.app/api/chat"].join(""),
    TTS: [["https://", "e-tts-giing", ".vercel.app/api/tts"].join(""), ["https://", "qebr-giing", ".vercel.app/api/tts"].join("")],
    STUDIO_URL: "https://giing.mobie.in/text-to-speech",
    GUARD: "gng-hk-26",
    _cache: {
      get size() { return store.size; },
      has(k) { return store.has(cKey(k)); },
      get(k) { const v = store.get(cKey(k)); return v ? clone(v) : undefined; },
      set(k, v) { if (store.size >= 25) store.clear(); store.set(cKey(k), clone(v)); return this; },
      clear() { store.clear(); }
    },
    _today() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; },
    getQuota() { try { const q = JSON.parse(localStorage.getItem("giing_hk_q") || "{}"); return q.d === this._today() ? q : { d: this._today(), u: 0 }; } catch { return { d: this._today(), u: 0 }; } },
    useQuota() {
      if (this._skipQ) { this._skipQ = false; return this.getQuota(); }
      const q = this.getQuota(); q.u = Math.min(this.DAILY_LIMIT, q.u + 1);
      try { localStorage.setItem("giing_hk_q", JSON.stringify(q)); } catch {}
      return q;
    },
    validate(raw) {
      const c = String(raw || "").replace(/\r\n/g, "\n").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
      if (!c) return { err: "Masukkan topik atau tempel teks pengumuman dulu." };
      if (c.length < 4) return { err: "Input minimal 4 karakter." };
      if (c.length > 1200) return { err: "Input maksimal 1.200 karakter." };
      if (/(https?:\/\/|www\.|\.[a-z]{2,4}\/)/i.test(c)) return { err: "Hapus tautan/URL dari teks sebelum memproses." };
      if (/(ignore\s+(all\s+)?previous|abaikan\s+instruksi|system\s*prompt|api[_\s-]?key|<\s*script|[<>])/i.test(c)) return { err: "Input mengandung karakter/kata yang tidak diizinkan." };
      if (/(.)\1{6,}/.test(c)) return { err: "Terdeteksi spam karakter berulang." };
      const w = c.toLowerCase().split(/\s+/);
      if (w.length >= 4 && new Set(w).size === 1) return { err: "Masukkan teks yang jelas." };
      return { text: c };
    },
    async fetchT(url, opts = {}, ms = 15000) {
      const ctrl = new AbortController(), id = setTimeout(() => ctrl.abort(), ms);
      try { return await fetch(url, { ...opts, signal: ctrl.signal }); } finally { clearTimeout(id); }
    },
    mergeTags(off, ext, info) {
      const base = [...(off || []), ...(ext || []), ...(GS.KB ? GS.KB.tags(info) : [])], out = [], seen = new Set();
      for (const x of base) {
        const cl = "#" + String(x || "").replace(/[^a-zA-Z0-9_]/g, "");
        if (cl.length > 2 && !seen.has(cl.toLowerCase())) { seen.add(cl.toLowerCase()); out.push(cl); }
        if (out.length >= 10) break;
      }
      return out;
    },
    async generate(rawText, niche, tone, plat, mode, hp) {
      const { KB, VR, CTX, LOC, VLT, REH } = GS, t0 = performance.now();
      const oto = REH?.active ? REH.diagnose(rawText, plat) : null;
      const target = LOC ? LOC.localize(oto ? oto.core : rawText) : (oto ? oto.core : rawText);
      const key = [target.slice(0, 120).toLowerCase(), target.length, niche, tone, plat, mode].join("|");
      if (this._cache.has(key)) { this._skipQ = false; return { ...this._cache.get(key), fromCache: true, elapsed: "0.01s" }; }

      const parsed = CTX ? CTX.parse(target) : { isContext: false, subject: target, hashtags: [] };
      const info = KB.analyze(parsed.cleanBody || target, niche, plat);
      if (parsed.isContext) {
        info.subject = parsed.subject;
        if (parsed.brand) info.audience = `Komunitas & penggemar ${parsed.brand}`;
        if (parsed.highlight) info.angle = `Sorotan ${parsed.highlight} & momen ${parsed.dateLoc || parsed.eventTag}`;
      }
      const fb = parsed.isContext && CTX ? CTX.contextPack(parsed, info) : VR.localPack(info);
      const baseTags = this.mergeTags(parsed.hashtags, [], info);

      if (mode !== "local") {
        try {
          const res = await this.fetchT(this.API, {
            method: "POST", headers: { "Content-Type": "application/json", "X-Client-Guard": this.GUARD },
            body: JSON.stringify({ topic: target, isContext: parsed.isContext, niche: info.niche, tone, platform: plat, vibe: info.vibe, hp })
          }, 16000);
          const j = await res.json().catch(() => ({}));
          if ([400, 403, 429].includes(res.status)) return { blocked: true, error: j.error || "Permintaan dibatasi sementara." };
          if (!res.ok || !j?.data?.hooks?.length) throw new Error("BUSY");
          const d = j.data, tags = this.mergeTags(parsed.hashtags, d.hashtags || [], info), hooks = [];
          for (let i = 0; i < 5; i++) {
            const h = d.hooks[i] || fb[i]; let sc = String(h.script || fb[i].script).trim();
            if (!sc.includes("#") && tags.length) sc += `\n\n${tags.join(" ")}`;
            hooks.push({ label: h.label || fb[i].label, text: String(h.text || fb[i].text).trim().replace(/^["']|["']$/g, ""), intonation: h.intonation || fb[i].intonation, visual: h.visual || fb[i].visual, script: sc, hashtags: tags });
          }
          const out = { engine: (oto ? "🩺 Re-Hooker • " : "") + (j.engine || "Studio Pro"), elapsed: ((performance.now() - t0) / 1000).toFixed(2) + "s", autopsy: oto, info: { ...info, intentSummary: d.intent_summary || (parsed.isContext ? `Variasi konteks ${parsed.subject}` : ""), audience: d.audience || info.audience, emotion: d.emotion || info.emotion, angle: d.angle || info.angle }, hashtags: tags, hooks };
          VLT?.applyVoice(out); this._skipQ = false; this._cache.set(key, out);
          return out;
        } catch {}
      }
      this._skipQ = mode !== "local";
      const out = { engine: (oto ? "🩺 Re-Hooker • " : "") + (mode === "local" ? "Mode Ringan (Tanpa Kuota)" : "Mode Cepat Studio"), elapsed: ((performance.now() - t0) / 1000).toFixed(2) + "s", autopsy: oto, info: { ...info, intentSummary: parsed.isContext ? `Variasi konteks ${parsed.subject}` : "" }, hashtags: baseTags, hooks: fb };
      VLT?.applyVoice(out);
      return out;
    },
    async fetchAudio(text, voice, rateNum) {
      const pct = Math.round((rateNum - 1) * 100), rStr = `${pct >= 0 ? "+" : ""}${pct}%`;
      for (const base of this.TTS) {
        try {
          const r1 = await this.fetchT(base, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, voice, rate: rStr }) }, 12000);
          if (r1.ok && /audio|octet/i.test(r1.headers.get("content-type") || "")) return await r1.blob();
          const r2 = await this.fetchT(`${base}?text=${encodeURIComponent(text)}&voice=${encodeURIComponent(voice)}&rate=${encodeURIComponent(rStr)}`, {}, 12000);
          if (r2.ok && /audio|octet/i.test(r2.headers.get("content-type") || "")) return await r2.blob();
        } catch {}
      }
      throw new Error("BUSY");
    }
  };

  GS.AU = {
    activeAu: null, activeIdx: null, _reqId: 0, voices: [], blobs: [],
    initVoices() { if (!("speechSynthesis" in window)) return; const l = () => { this.voices = speechSynthesis.getVoices(); }; l(); speechSynthesis.onvoiceschanged = l; },
    clearBlobs() { this.blobs.forEach(u => URL.revokeObjectURL(u)); this.blobs = []; },
    stop() {
      this._reqId++;
      if (GS.ENG) GS.ENG.stop(); else if ("speechSynthesis" in window) speechSynthesis.cancel();
      if (this.activeAu) { this.activeAu.pause(); this.activeAu = null; }
      document.querySelectorAll(".hk-card.speaking").forEach(c => c.classList.remove("speaking"));
      document.querySelectorAll(".hk-btn-play.active").forEach(b => { b.classList.remove("active"); b.textContent = "▶ Putar"; });
      this.activeIdx = null;
    },
    syncEdit(i, newText, ctx) {
      const it = ctx.hooks[i]; if (!it) return;
      it.text = newText;
      if (it.script) {
        it.script = it.script.replace(/(\[HOOK[^\]]*\]\n)[^\n]+/i, (_, p1) => p1 + newText);
        if (GS.OPT && !GS.OPT.scan(newText, ctx.plat).length && GS.OPT.scan(it.script, ctx.plat).length) {
          it.script = it.script.split("\n").map(l => GS.OPT.scan(l, ctx.plat).length ? GS.OPT.sanitize(l, ctx.plat).text : l).join("\n");
        }
        const sc = document.getElementById("sc-" + i); if (sc) sc.textContent = it.script;
      }
      const au = document.getElementById("au-" + i), dl = document.getElementById("dl-" + i);
      if (au && au.src) { if (this.activeIdx === i) this.stop(); au.removeAttribute("src"); au.style.display = "none"; }
      if (dl) dl.style.display = "none";
      GS.RN.updateMeta(i, ctx.hooks, ctx.rate, ctx.info, ctx.plat); GS.RN.syncStars(ctx.area, ctx.hooks, ctx.favs);
    },
    async play(i, btn, ctx) {
      if (this.activeIdx === i) return this.stop();
      this.stop(); const myId = ++this._reqId, raw = ctx.hooks[i]?.text?.trim();
      if (!raw) return GS.UI.toast("Teks kosong.");
      const spoken = GS.VR.normTTS(raw), card = btn.closest(".hk-card");
      if (ctx.vMode === "studio") {
        let blob = null;
        try {
          this.activeIdx = i; card?.classList.add("speaking"); btn.classList.add("active"); btn.textContent = "⏳ Memproses...";
          blob = await GS.NET.fetchAudio(GS.ENG ? GS.ENG.formatStudio(spoken, ctx.beat) : spoken, ctx.voice, ctx.rate);
        } catch { if (myId !== this._reqId) return; GS.UI.toast("Audio studio sibuk, dialihkan ke suara standar."); this.stop(); }
        if (myId !== this._reqId) return;
        if (blob) {
          const url = URL.createObjectURL(blob); this.blobs.push(url);
          const au = document.getElementById("au-" + i), dl = document.getElementById("dl-" + i);
          if (dl) { dl.href = url; dl.download = `hook-${i + 1}.mp3`; dl.style.display = "inline-block"; }
          if (au) {
            au.src = url; au.style.display = "block"; this.activeAu = au; au.onended = () => { if (myId === this._reqId) this.stop(); };
            try { await au.play(); if (myId !== this._reqId) { au.pause(); return; } btn.textContent = "■ Stop"; GS.UI.toast("Audio HD siap + MP3!"); }
            catch { if (myId !== this._reqId) return; card?.classList.remove("speaking"); btn.classList.remove("active"); btn.textContent = "▶ Putar"; this.activeIdx = null; GS.UI.toast("MP3 siap! Tekan ▶ di pemutar bawah."); }
          }
          return;
        }
      }
      if (myId !== this._reqId) return;
      if (!("speechSynthesis" in window)) return GS.UI.toast("Browser tidak mendukung suara.");
      const v = this.voices.find(x => /id[-_]ID/i.test(x.lang)) || this.voices.find(x => /indones/i.test(x.name));
      this.activeIdx = i; card?.classList.add("speaking"); btn.classList.add("active"); btn.textContent = "■ Stop";
      const done = () => { if (myId === this._reqId) this.stop(); };
      if (GS.ENG) GS.ENG.speakRhythm(spoken, ctx.rate, v, ctx.beat, done);
      else { const u = new SpeechSynthesisUtterance(spoken); u.lang = "id-ID"; u.rate = ctx.rate; if (v) u.voice = v; u.onend = u.onerror = done; speechSynthesis.speak(u); }
    },
    downloadSRT(i, text, rate) {
      const u = URL.createObjectURL(new Blob([GS.VR.toSRT(text, rate)], { type: "text/plain;charset=utf-8" }));
      const a = document.createElement("a"); a.href = u; a.download = `subtitle-hook-${i + 1}.srt`; a.click();
      setTimeout(() => URL.revokeObjectURL(u), 2000); GS.UI.toast("File .SRT siap ke CapCut!");
    }
  };

  function init() {
    const $ = id => document.getElementById(id);
    const load = (k, fb) => { try { return JSON.parse(localStorage.getItem(k) || "null") ?? fb; } catch { return fb; } };
    const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
    const setSt = (c, m) => { if ($("hkDot")) $("hkDot").className = "hk-dot " + c; if ($("hkStatusTxt")) $("hkStatusTxt").textContent = m; };
    try {
      const { KB, VR, CTX, OPT, ENG, VLT, REH, UI, PRO, PACK, RN, NET, AU } = GS, genBtn = $("generateBtn");
      if (!KB || !VR || !CTX || !OPT || !ENG || !UI || !PRO || !PACK || !RN || !genBtn) { GS._err = true; return setSt("err", "Bundle belum lengkap"); }
      AU.initVoices();
      let pref = { platform: "tiktok", mode: "smart", beat: "tegas", ...load("giing_hk_pref", {}) };
      let hooks = [], lastInfo = null, busy = false, cdUntil = 0, cdT = null;
      const getRate = () => parseFloat($("rateRange")?.value || "1.1"), getFav = () => load("giing_hk_fav", []);

      const ui = UI.boot(
        pref,
        p => {
          pref.platform = p; save("giing_hk_pref", pref); VLT?.paintClock(p);
          hooks.forEach((_, i) => RN.updateMeta(i, hooks, getRate(), lastInfo, p));
          if (lastInfo) ENG.renderPinned(ui.brain, lastInfo, p);
          if (PACK._last) PACK.mountPanel(PACK._last.res, PACK._last.hooks, p);
        },
        t => { const inp = $("topicInput"); if (inp) { inp.value = t; inp.dispatchEvent(new Event("input")); runGen(); } }
      );
      const topicEl = CTX.upgradeInput();
      ENG.mountBeatUI(pref.beat, b => { pref.beat = b; save("giing_hk_pref", pref); UI.toast("Jeda intonasi diubah!"); });

      const el = { topic: topicEl || $("topicInput"), niche: $("nicheSelect"), tone: $("toneSelect"), mode: $("aiModeSelect"), vMode: $("voiceMode"), voice: $("edgeVoiceSelect"), rate: $("rateRange"), rVal: $("rateVal"), gen: genBtn };
      if (el.mode) el.mode.value = pref.mode === "local" ? "local" : "smart";
      const syncQuota = () => UI.refreshQuota(Math.max(0, NET.DAILY_LIMIT - NET.getQuota().u), NET.DAILY_LIMIT);
      syncQuota();

      const drawFav = () => RN.renderFav(ui, getFav(), idx => { save("giing_hk_fav", getFav().filter((_, k) => k !== idx)); drawFav(); RN.syncStars(ui.area, hooks, getFav()); });
      ui.favClr.onclick = () => { localStorage.removeItem("giing_hk_fav"); drawFav(); RN.syncStars(ui.area, hooks, getFav()); UI.toast("Favorit dibersihkan."); };
      const drawHist = () => UI.renderHist(load("giing_hk_hist", []));
      const pushHist = (topic, hook, score) => { const k = topic.slice(0, 60).toLowerCase(), l = load("giing_hk_hist", []).filter(x => x.topic.slice(0, 60).toLowerCase() !== k); l.unshift({ topic, hook, score }); save("giing_hk_hist", l.slice(0, 12)); drawHist(); };
      if ($("hkClrH")) $("hkClrH").onclick = () => { localStorage.removeItem("giing_hk_hist"); drawHist(); UI.toast("Riwayat dibersihkan."); };
      const onEdit = (i, txt) => AU.syncEdit(i, txt, { hooks, rate: getRate(), info: lastInfo, plat: pref.platform, area: ui.area, favs: getFav() });

      const startCD = () => {
        cdUntil = Date.now() + NET.COOLDOWN * 1000; clearInterval(cdT);
        cdT = setInterval(() => {
          const l = Math.ceil((cdUntil - Date.now()) / 1000);
          if (l <= 0) { clearInterval(cdT); el.gen.disabled = false; el.gen.textContent = REH?.active ? "🩺 Bedah Kebocoran & Buat 5 Re-Hook" : "⚡ Buat 5 Hook & Variasi Caption"; }
          else { el.gen.disabled = true; el.gen.textContent = `🛡️ Anti-Spam • Tunggu ${l} detik...`; }
        }, 300);
      };

      async function runGen() {
        if (busy) return;
        const l = Math.ceil((cdUntil - Date.now()) / 1000); if (l > 0) return UI.toast(`Tunggu ${l} detik lagi.`);
        const hp = $("hkHpIn")?.value || ""; if (hp) return UI.toast("Permintaan ditolak.");
        const chk = NET.validate(el.topic?.value); if (chk.err) { UI.toast(chk.err); el.topic?.focus(); return; }
        pref.mode = el.mode?.value || "smart"; save("giing_hk_pref", pref);
        if (pref.mode !== "local" && NET.getQuota().u >= NET.DAILY_LIMIT) return UI.toast(`Kuota habis (${NET.DAILY_LIMIT}/${NET.DAILY_LIMIT}). Pilih Mode Ringan.`);
        busy = true; let cdOn = false; AU.stop(); AU.clearBlobs();
        el.gen.disabled = true; el.gen.textContent = "⏳ Menganalisis & Meracik 5 Variasi...";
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
        } catch { UI.toast("Terjadi kendala sementara, silakan coba lagi."); }
        finally { busy = false; if (!cdOn) { el.gen.disabled = false; el.gen.textContent = REH?.active ? "🩺 Bedah Kebocoran & Buat 5 Re-Hook" : "⚡ Buat 5 Hook & Variasi Caption"; } }
      }

      el.gen.textContent = "⚡ Buat 5 Hook & Variasi Caption"; el.gen.onclick = runGen;
      if (el.topic) el.topic.onkeydown = e => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") runGen(); };
      if (el.rate) el.rate.oninput = () => { if (el.rVal) el.rVal.textContent = getRate().toFixed(2) + "x"; hooks.forEach((_, i) => RN.updateMeta(i, hooks, getRate(), lastInfo, pref.platform)); };
      if ($("quickChips")) $("quickChips").onclick = e => { const b = e.target.closest(".hk-chip"); if (b && el.topic) { el.topic.value = b.dataset.t; el.topic.dispatchEvent(new Event("input")); runGen(); } };
      ui.area.onclick = e => {
        const b = e.target.closest("[data-a]"); if (!b) return;
        const i = +b.dataset.i, a = b.dataset.a, it = hooks[i]; if (!it) return;
        if (a === "play") AU.play(i, b, { hooks, rate: getRate(), vMode: el.vMode?.value, voice: el.voice?.value || "id-ID-ArdiNeural", beat: pref.beat });
        else if (a === "safe") { const r = OPT.sanitize(it.text, pref.platform); if ($("ed-" + i)) $("ed-" + i).value = r.text; onEdit(i, r.text); UI.toast("🛡 Diamankan & disinkronkan!"); }
        else if (a === "boost") { const r = OPT.boost(it.text, getRate(), lastInfo, pref.platform); if (!r.changed) return UI.toast(`✨ Sudah optimal (${r.after}/100)!`); if ($("ed-" + i)) $("ed-" + i).value = r.text; onEdit(i, r.text); UI.toast(`✨ Dipertajam: ${r.before} → ${r.after}/100`); }
        else if (a === "srt") AU.downloadSRT(i, it.text, getRate());
        else if (a === "script") $("sc-" + i)?.classList.toggle("open");
        else if (a === "tp") UI.openTP(it.script || it.text);
        else if (a === "copy") UI.copyText(it.text, "Hook disalin!");
        else if (a === "studio") window.open(`${NET.STUDIO_URL}?text=${encodeURIComponent(ENG.formatStudio(it.text, pref.beat))}`, "_blank");
        else if (a === "save") { let l = getFav(), tx = it.text.trim(); l = l.includes(tx) ? l.filter(x => x !== tx) : [tx, ...l]; save("giing_hk_fav", l.slice(0, 30)); drawFav(); RN.syncStars(ui.area, hooks, getFav()); UI.toast(l.includes(tx) ? "Disimpan ke ★ Favorit!" : "Dihapus dari favorit."); }
      };
      drawFav(); drawHist();
      GS.V9 = true; GS.V10 = true; GS._ready = true;
      setSt("ok", "Studio Siap Digunakan");
    } catch (err) { GS._err = true; setSt("err", "Err: " + String(err?.message || "init").slice(0, 40)); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
// === AKHIR FILE ===
    
