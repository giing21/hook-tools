window.GS = window.GS || {};
window.GS.GRW = {
  KEY: "giing_hk_bonus_v11",
  SITE: "https://giing.mobie.in/hook-generator",
  _state: { hooks: [], info: null, plat: "tiktok", rate: 1.1 },

  today() {
    return window.GS.NET?._today ? window.GS.NET._today() : new Date().toISOString().slice(0, 10);
  },

  isUnlocked() {
    try { return localStorage.getItem(this.KEY) === this.today(); } catch { return false; }
  },

  applyBonus() {
    if (this.isUnlocked() && window.GS.NET && window.GS.NET.DAILY_LIMIT < 15) {
      window.GS.NET.DAILY_LIMIT = 15;
    }
  },

  injectCSS() {
    if (document.getElementById("hkGrwCss")) return;
    const s = document.createElement("style");
    s.id = "hkGrwCss";
    s.textContent =
      ".hk-grow-bar{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:8px 11px;margin-bottom:10px;border-radius:11px;background:linear-gradient(90deg,rgba(16,185,129,.12),rgba(34,211,238,.1));border:1px solid rgba(52,211,153,.35);font-size:.73rem;color:#d1fae5}" +
      ".hk-grow-btn{padding:5px 11px;border-radius:999px;border:1px solid #34d399;background:rgba(16,185,129,.24);color:#ecfdf5;font-size:.72rem;font-weight:700;cursor:pointer;flex-shrink:0}" +
      ".hk-btn-card{background:rgba(245,158,11,.15)!important;border-color:rgba(251,191,36,.45)!important;color:#fde68a!important}";
    document.head.appendChild(s);
  },

  mountBar() {
    this.injectCSS();
    const anchor = document.getElementById("hkClkBar") || document.querySelector(".hk-hw-bar");
    if (!anchor || document.getElementById("hkGrowBar")) return;
    const bar = document.createElement("div");
    bar.id = "hkGrowBar";
    bar.className = "hk-grow-bar";
    anchor.insertAdjacentElement("afterend", bar);
    this.paintBar();
  },

  paintBar() {
    const bar = document.getElementById("hkGrowBar");
    if (!bar) return;
    const done = this.isUnlocked();
    bar.innerHTML = done
      ? '<span>🎁 <b>Bonus +5 Kuota Aktif Hari Ini!</b> Suka alat ini? Bagikan ke sesama kreator.</span><button type="button" id="hkShrBtn" class="hk-grow-btn">📤 Bagikan Tool</button>'
      : '<span>🚀 <b>Buka +5 Kuota Mode Cerdas Gratis:</b> Bagikan tool ini ke 1 teman atau grup WA!</span><button type="button" id="hkShrBtn" class="hk-grow-btn">🎁 Bagikan &amp; Buka +5</button>';
    document.getElementById("hkShrBtn").onclick = () => this.shareTool();
  },

  async shareTool() {
    const msg = `Lagi pakai Auto-Hook Generator 3 Detik gratis ini—bisa bikin 5 hook viral, kurva retensi, Radar Anti-Limit, subtitle SRT CapCut & audio MP3 tanpa login!\n\nCoba di sini: ${this.SITE}`;
    let ok = false;
    if (navigator.share) {
      try { await navigator.share({ title: "Auto-Hook Generator 3 Detik Pro", text: msg, url: this.SITE }); ok = true; }
      catch (e) { if (e && e.name === "AbortError") return; }
    }
    if (!ok) {
      window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank", "noopener");
      ok = true;
    }
    if (ok && !this.isUnlocked()) {
      setTimeout(() => {
        try { localStorage.setItem(this.KEY, this.today()); } catch {}
        this.applyBonus();
        const N = window.GS.NET;
        if (N && window.GS.UI) window.GS.UI.refreshQuota(Math.max(0, N.DAILY_LIMIT - N.getQuota().u), N.DAILY_LIMIT);
        this.paintBar();
        window.GS.UI?.toast("🎁 Terima kasih! Bonus +5 Kuota Mode Cerdas aktif hari ini!");
      }, 1400);
    }
  },

  rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  },

  wrap(c, text, x, y, maxW, lh, maxL) {
    const w = String(text || "").split(/\s+/);
    let line = "", count = 0;
    for (let i = 0; i < w.length; i++) {
      const t = line ? line + " " + w[i] : w[i];
      if (c.measureText(t).width > maxW && line) {
        c.fillText(line, x, y); y += lh; count++; line = w[i];
        if (count >= maxL - 1) break;
      } else line = t;
    }
    if (line) c.fillText(line.length > 44 ? line.slice(0, 41) + "..." : line, x, y);
  },

  exportScoreCard(i) {
    const { VR, OPT, UI } = window.GS;
    const text = document.getElementById("ed-" + i)?.value?.trim() || this._state.hooks[i]?.text || "";
    if (!text) return UI?.toast("Teks hook kosong.");
    const m = VR.predict(text, this._state.rate, this._state.info, this._state.plat);
    const safe = !OPT || OPT.scan(text, this._state.plat).length === 0;
    const pName = this._state.info?.platform?.name || "TikTok FYP";

    const cv = document.createElement("canvas"); cv.width = 720; cv.height = 900;
    const c = cv.getContext("2d");
    const bg = c.createLinearGradient(0, 0, 720, 900);
    bg.addColorStop(0, "#090f1e"); bg.addColorStop(1, "#141d36");
    c.fillStyle = bg; c.fillRect(0, 0, 720, 900);

    // Header badge
    c.fillStyle = "rgba(34,211,238,0.16)"; this.rr(c, 48, 48, 624, 56, 28); c.fill();
    c.fillStyle = "#67e8f9"; c.font = "bold 22px system-ui,sans-serif"; c.textAlign = "center";
    c.fillText(`AUTO-HOOK STUDIO PRO  •  ${pName.toUpperCase()}`, 360, 84);

    // Skor utama
    c.fillStyle = "#111a2e"; this.rr(c, 48, 132, 624, 178, 22); c.fill();
    c.strokeStyle = "rgba(34,211,238,0.4)"; c.lineWidth = 2; c.stroke();
    c.fillStyle = "#94a3b8"; c.font = "600 22px system-ui,sans-serif"; c.fillText("PREDIKSI SKOR VIRAL 3 DETIK", 360, 174);
    c.fillStyle = m.score >= 78 ? "#34d399" : "#fcd34d"; c.font = "800 78px system-ui,sans-serif";
    c.fillText(`${m.score}/100`, 360, 256);
    c.fillStyle = safe ? "#6ee7b7" : "#fca5a5"; c.font = "bold 21px system-ui,sans-serif";
    c.fillText(`${safe ? "✓ LOLOS SAFE-WORD" : "⚠ PERLU AMANKAN"}  •  DURASI ~${m.sec} DTK`, 360, 294);

    // Kotak Hook
    c.fillStyle = "#0b1222"; this.rr(c, 48, 336, 624, 210, 20); c.fill();
    c.fillStyle = "#a5b4fc"; c.font = "bold 20px system-ui,sans-serif"; c.textAlign = "left";
    c.fillText("KALIMAT HOOK SIAP REKAM:", 78, 378);
    c.fillStyle = "#f8fafc"; c.font = "bold 30px system-ui,sans-serif";
    this.wrap(c, `"${text}"`, 78, 424, 564, 42, 3);

    // Kurva Retensi
    c.fillStyle = "#111a2e"; this.rr(c, 48, 572, 624, 196, 20); c.fill();
    c.fillStyle = "#67e8f9"; c.font = "bold 21px system-ui,sans-serif";
    c.fillText(`KURVA RETENSI:  DTK 1 (${m.ret.d1}%)  →  DTK 2 (${m.ret.d2}%)  →  DTK 3 (${m.ret.d3}%)`, 78, 612);
    const pts = [[88, 636], [268, 742 - m.ret.d1 * 1.1], [448, 742 - m.ret.d2 * 1.1], [628, 742 - m.ret.d3 * 1.1]];
    c.strokeStyle = "#22d3ee"; c.lineWidth = 6; c.beginPath();
    pts.forEach(([px, py], k) => k ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke();
    pts.slice(1).forEach(([px, py]) => { c.fillStyle = "#34d399"; c.beginPath(); c.arc(px, py, 9, 0, 6.28); c.fill(); });

    // Footer Watermark Marketing
    c.fillStyle = "#6366f1"; this.rr(c, 48, 796, 624, 62, 16); c.fill();
    c.fillStyle = "#ffffff"; c.font = "bold 23px system-ui,sans-serif"; c.textAlign = "center";
    c.fillText("Buat gratis di  giing.mobie.in/hook-generator", 360, 835);

    cv.toBlob(async blob => {
      if (!blob) return UI?.toast("Gagal membuat gambar.");
      const file = new File([blob], `skor-hook-${m.score}.png`, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], title: `Skor Hook ${m.score}/100`, text: `Skor hook kontenku ${m.score}/100! Cek punyamu gratis di ${this.SITE}` }); return; }
        catch {}
      }
      const u = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = u; a.download = `skor-hook-${m.score}.png`; a.click();
      setTimeout(() => URL.revokeObjectURL(u), 2000);
      UI?.toast("📸 Kartu Skor PNG diunduh! Siap bagikan ke Story.");
    }, "image/png");
  },

  attachCards(hooks, info, ctx) {
    this._state = { hooks, info, plat: ctx?.plat || "tiktok", rate: ctx?.rate || 1.1 };
    hooks.forEach((_, i) => {
      const card = document.getElementById("ed-" + i)?.closest(".hk-card");
      const acts = card?.querySelector(".hk-acts");
      if (!acts || document.getElementById("scard-" + i)) return;
      const b = document.createElement("button");
      b.type = "button"; b.id = "scard-" + i; b.className = "hk-btn hk-btn-card";
      b.textContent = "📸 Kartu Skor";
      b.onclick = () => this.exportScoreCard(i);
      acts.appendChild(b);
    });
  }
};

(() => {
  const GS = window.GS;
  GS.GRW.applyBonus();
  if (GS.UI && GS.UI.boot) {
    const orig = GS.UI.boot;
    GS.UI.boot = function() { const r = orig.apply(this, arguments); GS.GRW.mountBar(); return r; };
  }
  if (GS.RN && GS.RN.renderAll) {
    const origR = GS.RN.renderAll;
    GS.RN.renderAll = function(res, ui, hooks, ctx) { const r = origR.apply(this, arguments); GS.GRW.attachCards(hooks, res.info, ctx); return r; };
  }
})();
// === AKHIR FILE ===
      
