window.GS = window.GS || {};
window.GS.PKIT = {
  KEY: "giing_hk_chk_v17",
  checks: [
    "Potong jeda napas/hening 0,3 dtk pertama sebelum hook diucapkan",
    "Teks overlay 0–2 detik sudah di dalam Safe-Zone (bebas tombol kanan)",
    "Volume pas: Vokal jernih (-3 dB) & musik latar tipis (-22 dB)",
    "Video tajam 1080p 30/60fps & bersih tanpa watermark aplikasi lain",
    "Cover 9:16 dipasang + Caption & Hashtag sudah bebas kata berisiko",
    "Pinned Comment sudah siap tempel di 1 menit pertama setelah tayang"
  ],

  injectCSS() {
    if (document.getElementById("hkPkitCss")) return;
    const s = document.createElement("style");
    s.id = "hkPkitCss";
    s.textContent =
      ".hk-pk-box{background:#11192c;border:1px solid rgba(52,211,153,.36);border-radius:14px;padding:12px;margin:12px 0}" +
      ".hk-pk-aud{background:#0b1220;border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:9px;margin:8px 0 12px;font-size:.74rem;line-height:1.5;color:#cbd5e1}" +
      ".hk-pk-bar{height:8px;background:#0b1220;border-radius:999px;overflow:hidden;margin:6px 0 9px;border:1px solid rgba(255,255,255,.1)}" +
      ".hk-pk-fill{height:100%;width:0%;background:linear-gradient(90deg,#f59e0b,#34d399);transition:width .2s}" +
      ".hk-pk-ls{display:grid;gap:6px}" +
      ".hk-pk-it{display:flex;align-items:flex-start;gap:8px;background:#0b1220;border:1px solid rgba(255,255,255,.08);border-radius:9px;padding:7px 9px;font-size:.74rem;color:#e2e8f0;cursor:pointer}" +
      ".hk-pk-it.ok{border-color:rgba(52,211,153,.4);color:#a7f3d0}";
    document.head.appendChild(s);
  },

  loadChk() {
    try { const a = JSON.parse(localStorage.getItem(this.KEY) || "[]"); return Array.isArray(a) ? a : []; }
    catch { return []; }
  },

  saveChk(a) { try { localStorage.setItem(this.KEY, JSON.stringify(a)); } catch {} },

  getRecipe(raw, plat) {
    const info = window.GS.KB?.analyze ? window.GS.KB.analyze(raw, "umum", plat) : { vibe: "solusi", niche: "umum" };
    const tSel = Array.from(document.querySelectorAll(".hk-panel select")).find(s => /santai|tegas|misterius/i.test(s.value));
    const tone = tSel ? tSel.value : "santai";

    if (info.vibe === "event_hype" || info.niche === "gaming") return {
      mood: "Phonk / Epic Hybrid Electronic (Energi Tinggi)", bpm: "126–138 BPM",
      mix: "Vokal 100% (-3 dB) • Backsound 14–18% (-20 dB)",
      sfx: "0.0s: Impact Boom • 1.5s: Glitch/Whoosh • 3.2s: Beat Drop",
      kw: "phonk hype beat gaming montage / epic riser transition"
    };
    if (tone === "misterius") return {
      mood: "Dark Tension / Lo-Fi Suspense Bass", bpm: "90–104 BPM",
      mix: "Vokal 100% (-3 dB) • Backsound 12–15% (-22 dB)",
      sfx: "0.0s: Deep Riser • 1.8s: Camera Click • 3.0s: Sub Bass Hit",
      kw: "dark mystery storytelling background music / suspense bass"
    };
    if (info.vibe === "sensory_vlog") return {
      mood: "Acoustic Chill / Aesthetic Lo-Fi Beat", bpm: "82–96 BPM",
      mix: "Suara Asli + Vokal 100% • Backsound 10–14% (-24 dB)",
      sfx: "0.0s: Soft Swoosh • 1.5s: Bubble Pop • 3.0s: Ambient Cut",
      kw: "aesthetic vlog lofi chill beat / cozy indonesian acoustic"
    };
    if (tone === "tegas" || info.niche === "jualan") return {
      mood: "Upbeat Modern Trap / Punchy Promo Beat", bpm: "112–124 BPM",
      mix: "Vokal 100% (-3 dB) • Backsound 12–16% (-22 dB)",
      sfx: "0.0s: Fast Whoosh • 1.5s: Cash/Ding Pop • 3.2s: Crisp Snap",
      kw: "upbeat viral tiktok product promo beat / motivational trap"
    };
    return {
      mood: "Clean Corporate Funk / Edukasi Ringan", bpm: "102–115 BPM",
      mix: "Vokal 100% (-3 dB) • Backsound 11–15% (-23 dB)",
      sfx: "0.0s: Light Whoosh • 1.8s: Pop Teks • 3.2s: Ding Transisi",
      kw: "clean tutorial background music / upbeat lofi edukasi"
    };
  },

  render(res, hooks) {
    this.injectCSS();
    const anchor = document.getElementById("hkAbBox") || document.getElementById("hkCalBox") || document.getElementById("ed-0")?.closest(".hk-card")?.parentElement || document.getElementById("hkPinBox");
    if (!anchor) return;
    let box = document.getElementById("hkPkitBox");
    if (!box) {
      box = document.createElement("div");
      box.id = "hkPkitBox";
      box.className = "hk-pk-box";
      anchor.insertAdjacentElement("afterend", box);
    }

    const raw = document.querySelector(".hk-panel textarea")?.value?.trim() || hooks?.[0]?.text || "";
    const plat = document.querySelector("[data-plat].active")?.dataset?.plat || "tiktok";
    const rec = this.getRecipe(raw, plat);
    const done = new Set(this.loadChk());

    box.innerHTML = "";
    const h1 = document.createElement("div");
    h1.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;";
    const t1 = document.createElement("strong");
    t1.style.cssText = "font-size:.84rem;color:#6ee7b7;";
    t1.textContent = "🔊 Resep Audio, BPM & SFX CapCut";
    const cp = document.createElement("button");
    cp.type = "button"; cp.className = "hk-btn"; cp.style.cssText = "padding:4px 9px;font-size:.69rem;";
    cp.textContent = "📋 Salin Resep";
    cp.onclick = () => window.GS.UI?.copyText(
      `=== RESEP AUDIO & SFX ===\nGenre: ${rec.mood}\nBPM: ${rec.bpm}\nMixing: ${rec.mix}\nSFX: ${rec.sfx}\nKata Kunci Cari Audio: ${rec.kw}`,
      "🔊 Resep audio & SFX disalin!"
    );
    h1.append(t1, cp);

    const aud = document.createElement("div");
    aud.className = "hk-pk-aud";
    aud.style.whiteSpace = "pre-line";
    aud.textContent =
      `🎵 Genre: ${rec.mood}\n` +
      `🥁 Tempo: ${rec.bpm}\n` +
      `🎚️ Mixing: ${rec.mix}\n` +
      `✨ Cue SFX: ${rec.sfx}\n` +
      `🔎 Cari di CapCut/TikTok: "${rec.kw}"`;

    const h2 = document.createElement("div");
    h2.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;";
    const t2 = document.createElement("strong");
    t2.style.cssText = "font-size:.82rem;color:#f1f5f9;";
    t2.textContent = "✅ Checklist Pra-Upload";
    const sc = document.createElement("span");
    sc.style.cssText = "font-size:.72rem;font-weight:700;color:#fcd34d;";
    const rst = document.createElement("button");
    rst.type = "button"; rst.className = "hk-btn"; rst.style.cssText = "padding:2px 8px;font-size:.67rem;";
    rst.textContent = "↻ Reset";
    const rGrp = document.createElement("div");
    rGrp.style.cssText = "display:flex;align-items:center;gap:6px;";
    rGrp.append(sc, rst);
    h2.append(t2, rGrp);

    const bar = document.createElement("div"); bar.className = "hk-pk-bar";
    const fill = document.createElement("div"); fill.className = "hk-pk-fill";
    bar.appendChild(fill);

    const ls = document.createElement("div"); ls.className = "hk-pk-ls";
    const paintMeter = () => {
      const pct = Math.round((done.size / this.checks.length) * 100);
      fill.style.width = pct + "%";
      sc.textContent = pct === 100 ? "🚀 100% SIAP FYP!" : `${pct}% Siap`;
      sc.style.color = pct === 100 ? "#34d399" : "#fcd34d";
    };

    const cbs = [];
    this.checks.forEach((txt, idx) => {
      const lb = document.createElement("label");
      lb.className = "hk-pk-it" + (done.has(idx) ? " ok" : "");
      const cb = document.createElement("input");
      cb.type = "checkbox"; cb.checked = done.has(idx);
      cb.style.marginTop = "2px";
      cb.onchange = () => {
        if (cb.checked) done.add(idx); else done.delete(idx);
        lb.classList.toggle("ok", cb.checked);
        this.saveChk(Array.from(done));
        paintMeter();
      };
      cbs.push([cb, lb]);
      const sp = document.createElement("span"); sp.textContent = txt;
      lb.append(cb, sp);
      ls.appendChild(lb);
    });

    rst.onclick = () => {
      done.clear(); this.saveChk([]);
      cbs.forEach(([cb, lb]) => { cb.checked = false; lb.classList.remove("ok"); });
      paintMeter();
    };

    paintMeter();
    box.append(h1, aud, h2, bar, ls);
  }
};

(() => {
  const GS = window.GS;
  if (GS.RN && GS.RN.renderAll) {
    const orig = GS.RN.renderAll;
    GS.RN.renderAll = function(res, ui, hooks) {
      const r = orig.apply(this, arguments);
      try { GS.PKIT.render(res, hooks); } catch {}
      return r;
    };
  }
})();
// === AKHIR FILE ===
        
