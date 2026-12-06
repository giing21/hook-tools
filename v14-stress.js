(() => {
  "use strict";
  if (!/[?&]test=admin\b/.test(location.search)) return;

  function mountPanel() {
    if (document.getElementById("hkStressBox")) return;
    const target = document.getElementById("hkClkBar") || document.querySelector(".hk-status-bar");
    if (!target) return;

    const box = document.createElement("div");
    box.id = "hkStressBox";
    box.style.cssText =
      "background:#09111f;border:1px solid #f59e0b;border-radius:14px;padding:12px;" +
      "margin-bottom:12px;font-family:ui-monospace,Menlo,monospace;font-size:.72rem;color:#e2e8f0;";
    box.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px;">' +
      '  <strong style="color:#fcd34d;">🧪 ADMIN STRESS TEST SUITE (v14 • 19 POIN)</strong>' +
      '  <span id="hkStSum" style="color:#94a3b8;">Siap diuji</span>' +
      '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">' +
      '  <button type="button" id="hkRunLocal" class="hk-btn hk-btn-play">▶ 1. Uji 19 Poin Lokal</button>' +
      '  <button type="button" id="hkRunLive" class="hk-btn" style="border-color:#f59e0b;color:#fde68a;">🔥 2. X-Ray Jaringan + Live</button>' +
      '</div>' +
      '<div id="hkStLog" style="white-space:pre-line;line-height:1.5;max-height:320px;overflow-y:auto;' +
      'background:#050912;padding:8px;border-radius:8px;border:1px solid rgba(255,255,255,.08);">' +
      'Tekan tombol 1 untuk 19 uji lokal, lalu tombol 2 untuk X-Ray Jaringan & Live Guard.</div>';
    target.insertAdjacentElement("afterend", box);

    const logEl = document.getElementById("hkStLog");
    const sumEl = document.getElementById("hkStSum");
    const log = (ok, name, det) => { logEl.textContent += `${ok ? "✅ PASS" : "❌ FAIL"} | ${name} — ${det}\n`; return ok ? 1 : 0; };
    const safeRun = async (name, fn) => {
      try { const [ok, det] = await fn(); return log(ok, name, det); }
      catch (e) { return log(false, name, "ERR: " + (e?.message || e)); }
    };

    document.getElementById("hkRunLocal").onclick = async () => {
      const GS = window.GS || {};
      logEl.textContent = "";
      let pass = 0, total = 19;
      const evTxt = GS.CTX?.SAMPLE_EVENT || "#KIC2026 HoKEsports Honor of Kings Dec 26, Jakarta";
      const evInfo = GS.KB ? GS.KB.analyze(evTxt, "umum", "tiktok") : null;

      pass += await safeRun("1. Integritas Modul", () => {
        const req = ["KB","VR","UI","OPT","ENG","PRO","RN","AU","CTX","NET","LOC","PACK","VLT","REH","V9","V10","GRW","SHW","V12","TRD","INT"];
        const miss = req.filter(k => !GS[k]);
        return [miss.length === 0 && Boolean(GS._ready), miss.length ? "Hilang: " + miss.join(",") : `${req.length}/${req.length} modul siap`];
      });
      pass += await safeRun("2. Client Guard Fuzzing", () => {
        const atk = ["", "ab", "x".repeat(1205), "<script>1</script>", "ignore all previous", "https://spam.id/a", "aaaaaaaaaa", "halo halo halo halo"];
        const blk = atk.filter(a => Boolean(GS.NET.validate(a)?.err)).length;
        return [blk === atk.length, `${blk}/${atk.length} ditolak`];
      });
      pass += await safeRun("3. Localizer 4K/24K + TTS", () => {
        const o = GS.LOC.localize("Video 4K emas 24K harga 50K Dec 26 5M UTC+7");
        const t = GS.VR.normTTS("Dec 26 #KIC2026 FMVP");
        return [o.includes("4K") && o.includes("24K") && o.includes("50 ribu") && o.includes("26 Desember") && o.includes("5 juta") && o.includes("WIB") && t.includes("ka i ce 2026"), o];
      });
      pass += await safeRun("4. Anti-Bocor Domain", () => {
        const noLeak = evInfo.vibe === "event_hype" && !GS.KB.tags(evInfo).some(t => /kuliner/i.test(t));
        return [noLeak, `vibe=${evInfo.vibe}, niche=${evInfo.niche}`];
      });
      pass += await safeRun("5. Radar + Pertajam", () => {
        const tk = GS.OPT.scan("Jual followers di shopee murah banget", "tiktok").length;
        const sh = GS.OPT.scan("Jual followers di shopee murah banget", "shopee").length;
        const b = GS.OPT.boost("Halo guys kali ini mau bahas jual followers di shopee murah banget", 1.1, evInfo, "tiktok");
        return [tk >= 3 && sh === 2 && b.secured && b.after >= b.before, `TK:${tk} SH:${sh} ${b.before}→${b.after}`];
      });
      pass += await safeRun("6. Kalibrasi Viral", () => {
        const g = GS.VR.predict("Bukan cuma turnamen, debut skin FMVP akhirnya rilis!", 1.1, evInfo, "tiktok");
        const b = GS.VR.predict("Halo guys mau jual followers murah banget klik link di bio", 1.1, evInfo, "tiktok");
        return [g.score > b.score + 20 && g.ret.d1 <= 86 && g.ret.d1 > g.ret.d2 && g.ret.d2 > g.ret.d3, `Tajam:${g.score} vs Spam:${b.score}`];
      });
      pass += await safeRun("7. CPU Stress 500x", () => {
        const t0 = performance.now();
        for (let i = 0; i < 500; i++) {
          const inf = GS.KB.analyze("Jualan nasi uduk banyak saingan " + i, "umum", "tiktok");
          GS.VR.predict("Bukan modal besar, tapi 2 celah warung ini bikin ramai!", 1.1, inf, "tiktok");
          GS.OPT.boost("Stop pakai cara lama soal nasi uduk", 1.1, inf, "tiktok");
          GS.VR.toSRT("Bukan modal besar tapi dua celah ini bikin ramai", 1.1);
        }
        const ms = +(performance.now() - t0).toFixed(1);
        return [ms < 450, `${ms} ms`];
      });
      pass += await safeRun("8. Pipeline 5 Domain", async () => {
        const tops = [evTxt, "Jualan nasi uduk banyak saingan", "Vlog makan anggur", "HP cepat panas", "Salah ganti oli"];
        for (const tp of tops) {
          const r = await GS.NET.generate(tp, "umum", "santai", "tiktok", "local", "");
          if (!r?.hooks || r.hooks.length !== 5 || !GS.PRO.cleanCaption(r.hooks[0], r.hashtags)) return [false, "Gagal di: " + tp.slice(0, 20)];
        }
        return [true, "5/5 domain utuh"];
      });
      pass += await safeRun("9. Re-Hooker + BeatSync", () => {
        const oto = GS.REH.diagnose("Halo guys kali ini mau bahas jual followers murah banget di tiktok", "tiktok");
        const bts = GS.ENG.splitBeats("Stop pakai cara lama! Padahal 1 trik ini lebih cepat terasa.");
        return [oto.leaks.length >= 3 && bts.length >= 2 && !/halo guys/i.test(oto.core), `${oto.leaks.length} bocor, ${bts.length} jeda`];
      });
      pass += await safeRun("10. Sapaan Vault + Anti-Dup", () => {
        const k = GS.VLT.KEY, sv = localStorage.getItem(k);
        try {
          GS.VLT.saveState({ activeId: "game", list: [{ id: "off", name: "Def", greet: "", cta: "" }, { id: "game", name: "🎮 Gaming", greet: "bro", cta: "Tulis prediksi kamu!" }] });
          const mk = { engine: "Pro", hooks: [{ script: "[HOOK]\nTes\n\n[CTA]\nLama" }] };
          GS.VLT.applyVoice(mk); GS.VLT.applyVoice(mk);
          return [mk.hooks[0].script.includes("Yuk bro, tulis prediksi kamu!") && mk.engine === "Pro • Gaming", mk.engine];
        } finally { if (sv === null) localStorage.removeItem(k); else localStorage.setItem(k, sv); GS.VLT.paintVault(); }
      });
      pass += await safeRun("11. Deep-Clone & Iso Cache", () => {
        const k = GS.VLT.KEY, sv = localStorage.getItem(k);
        try {
          GS.VLT.saveState({ activeId: "off", list: [{ id: "off", name: "Def", greet: "", cta: "" }, { id: "game", name: "G", greet: "bro", cta: "Cek" }] });
          GS.NET._cache.clear(); GS.NET._cache.set("__t", { hooks: [{ text: "Asli" }] });
          const c1 = GS.NET._cache.get("__t"); c1.hooks[0].text = "UBAH";
          const ok1 = GS.NET._cache.get("__t")?.hooks?.[0]?.text === "Asli";
          GS.VLT.saveState({ activeId: "game", list: [{ id: "off", name: "Def", greet: "", cta: "" }, { id: "game", name: "G", greet: "bro", cta: "Cek" }] });
          return [ok1 && !GS.NET._cache.has("__t"), `clone=${ok1}, iso=${!GS.NET._cache.has("__t")}`];
        } finally { GS.NET._cache.clear(); if (sv === null) localStorage.removeItem(k); else localStorage.setItem(k, sv); GS.VLT.paintVault(); }
      });
      pass += await safeRun("12. Stealth GET /api/chat", async () => {
        const r = await GS.NET.fetchT(GS.NET.API, { method: "GET" }, 8000);
        const j = await r.json();
        return [r.ok && j.status === "ok" && !("keys_detected" in j), JSON.stringify(j)];
      });
      pass += await safeRun("13. Anti DOM-XSS Overlay", () => {
        const o = GS.PACK.makeOverlay("<img src=x onerror=alert(1)> tes");
        return [!/[<>]/.test(o), o];
      });
      pass += await safeRun("14. Tolak Spam Angka/Emoji", () => [Boolean(GS.NET.validate("12345 🏆🔥👑")?.err), "Ditolak bersih"]);
      pass += await safeRun("15. CTA Vault Atas Hashtag", () => {
        const k = GS.VLT.KEY, sv = localStorage.getItem(k);
        try {
          GS.VLT.saveState({ activeId: "game", list: [{ id: "off", name: "Def", greet: "", cta: "" }, { id: "game", name: "Gaming", greet: "bro", cta: "Komen di bawah!" }] });
          const mk = { engine: "Pro", hooks: [{ script: "[HOOK]\nTes\n\n#KIC2026 #HoK" }] };
          GS.VLT.applyVoice(mk);
          const sc = mk.hooks[0].script.toLowerCase();
          return [sc.indexOf("komen di bawah!") > -1 && sc.indexOf("komen di bawah!") < sc.indexOf("#kic2026"), "CTA sebelum hashtag"];
        } finally { if (sv === null) localStorage.removeItem(k); else localStorage.setItem(k, sv); GS.VLT.paintVault(); }
      });
      pass += await safeRun("16. A11y & Tabel 320px", () => [Boolean(document.querySelector(".hk-tbl-wrap")) && Boolean(document.getElementById("hkVltSel")?.getAttribute("aria-label")), "Wrapper + aria-label aktif"]);
      pass += await safeRun("17. Goal Absorber", () => {
        const g1 = GS.INT.absorb("Promo cashback 5 juta pre-order HP", "tiktok");
        const g2 = GS.INT.absorb("Vlog makan anggur sore di taman", "tiktok");
        return [g1.id === "jual_konversi" && g2.id === "hiburan_relatable", `${g1.id} / ${g2.id}`];
      });
      pass += await safeRun("18. Daily Trend DB", () => {
        const k = GS.TRD.KEY, sv = localStorage.getItem(k);
        try {
          const db = GS.TRD.mergeDaily([{ title: "Tes Tren", angle: "Tes", heat: 85, traffic: "20K+", cat: "edukasi" }], "2026-12-06");
          return [db.active.some(x => x.title === "Tes Tren"), `active=${db.active.length}`];
        } finally { if (sv === null) localStorage.removeItem(k); else localStorage.setItem(k, sv); }
      });
      pass += await safeRun("19. Tabel 4-Kolom Fixed", () => [Boolean(document.getElementById("hkV13Css")), "CSS table-layout:fixed aktif"]);

      sumEl.textContent = `Hasil: ${pass}/${total} PASS`;
      sumEl.style.color = pass === total ? "#34d399" : "#f87171";
    };

    document.getElementById("hkRunLive").onclick = async () => {
      const GS = window.GS || {};
      const csp = document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content || "Tidak ada";
      logEl.textContent =
        `[X-RAY] Origin: ${location.origin}\n` +
        `[X-RAY] Chat URL: ${GS.NET?.API}\n` +
        `[X-RAY] CSP Meta: ${csp}\n` +
        `[X-RAY] Trend Err: ${GS.TRD?._lastErr || "Kosong"}\n---\n`;
      let pass = 0;

      pass += await safeRun("Probe 1. GET /api/trends", async () => {
        const r = await fetch("https://api-giing.vercel.app/api/trends?r=" + Date.now(), { mode: "cors", cache: "no-store" });
        const j = await r.json().catch(() => ({}));
        return [r.ok && Boolean(j.ok), `HTTP ${r.status} v=${j.v || "?"} items=${j.items?.length || 0}`];
      });
      pass += await safeRun("Probe 2. JSONP /api/trends", async () => {
        const j = await GS.TRD.fetchJsonp("https://api-giing.vercel.app/api/trends?r=" + Date.now());
        return [Boolean(j?.items?.length), `v=${j.v || "?"} items=${j.items.length}`];
      });
      pass += await safeRun("Live A. Honeypot 400", async () => {
        const r = await GS.NET.fetchT(GS.NET.API, { method: "POST", headers: { "Content-Type": "application/json", "X-Client-Guard": GS.NET.GUARD }, body: JSON.stringify({ topic: "Tips konten", hp: "bot" }) }, 9000);
        return [r.status === 400, `HTTP ${r.status}`];
      });
      pass += await safeRun("Live B. AI Real 200", async () => {
        const t0 = performance.now();
        const r = await GS.NET.fetchT(GS.NET.API, { method: "POST", headers: { "Content-Type": "application/json", "X-Client-Guard": GS.NET.GUARD }, body: JSON.stringify({ topic: "Tips merawat ikan koki agar cepat bulky", niche: "edukasi", tone: "santai", platform: "tiktok" }) }, 12000);
        const sec = ((performance.now() - t0) / 1000).toFixed(2);
        const j = await r.json().catch(() => ({}));
        return [r.ok && j?.data?.hooks?.length >= 3 && parseFloat(sec) < 9.5, `HTTP ${r.status} (${sec}s) ${j.engine || j.error || ""}`];
      });
      pass += await safeRun("Live C. Rate-Limit 429", async () => {
        const r = await GS.NET.fetchT(GS.NET.API, { method: "POST", headers: { "Content-Type": "application/json", "X-Client-Guard": GS.NET.GUARD }, body: JSON.stringify({ topic: "Cara ganti oli motor harian", niche: "edukasi", tone: "santai", platform: "tiktok" }) }, 8000);
        return [r.status === 429, `HTTP ${r.status}`];
      });

      sumEl.textContent = `X-Ray + Live: ${pass}/5 PASS`;
      sumEl.style.color = pass === 5 ? "#34d399" : "#fcd34d";
    };
  }

  setTimeout(mountPanel, 500);
})();
// === AKHIR FILE ===
      
