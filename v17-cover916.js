window.GS = window.GS || {};
window.GS.COV = {
  _hooks: [], _th: "cyber", _safe: true,
  themes: {
    cyber: { n: "⚡ Cyber", b1: "#071124", b2: "#0f2d4f", ac: "#22d3ee", pb: "#0e3a52", pt: "#67e8f9", tx: "#f8fafc", sb: "#bae6fd" },
    merah: { n: "🔥 Viral", b1: "#1f060c", b2: "#4d0b18", ac: "#fbbf24", pb: "#dc2626", pt: "#ffffff", tx: "#ffffff", sb: "#fde68a" },
    emas: { n: "👑 Emas", b1: "#120f0b", b2: "#2e2414", ac: "#f59e0b", pb: "#453314", pt: "#fcd34d", tx: "#fef3c7", sb: "#e7e5e4" },
    bersih: { n: "🤍 Bersih", b1: "#f8fafc", b2: "#e2e8f0", ac: "#0284c7", pb: "#0284c7", pt: "#ffffff", tx: "#0f172a", sb: "#334155" }
  },

  injectCSS() {
    if (document.getElementById("hkCovCss")) return;
    const s = document.createElement("style");
    s.id = "hkCovCss";
    s.textContent =
      ".hk-btn-cov{background:rgba(244,114,182,.15)!important;border-color:rgba(244,114,182,.45)!important;color:#fbcfe8!important}" +
      "#hkCovOv{position:fixed;inset:0;z-index:99999;background:rgba(5,9,20,.92);display:none;align-items:center;justify-content:center;padding:10px;overflow-y:auto}" +
      "#hkCovOv.on{display:flex}" +
      ".hk-cov-dlg{width:100%;max-width:440px;max-height:94vh;overflow-y:auto;background:#0d1528;border:1px solid rgba(244,114,182,.45);border-radius:16px;padding:12px;color:#f1f5f9}" +
      "#hkCovCv{display:block;width:198px;height:352px;margin:8px auto;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:#050912}" +
      ".hk-cov-in{width:100%;box-sizing:border-box;background:#131d33;color:#f1f5f9;border:1px solid rgba(255,255,255,.12);border-radius:8px;padding:7px;font-size:.76rem;font-family:inherit;margin-bottom:6px}" +
      ".hk-cov-ths{display:flex;gap:5px;flex-wrap:wrap;justify-content:center;margin:6px 0 8px}" +
      ".hk-cov-th{padding:5px 9px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:#17223a;color:#cbd5e1;font-size:.7rem;font-weight:700;cursor:pointer}" +
      ".hk-cov-th.on{border-color:#f472b6;background:rgba(244,114,182,.2);color:#fbcfe8}";
    document.head.appendChild(s);
  },

  rRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  },

  wrap(ctx, txt, maxW, maxL) {
    const ws = String(txt || "").trim().split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = "";
    for (const w of ws) {
      const test = cur ? cur + " " + w : w;
      if (ctx.measureText(test).width <= maxW || !cur) cur = test;
      else {
        lines.push(cur); cur = w;
        if (lines.length >= maxL - 1) break;
      }
    }
    if (cur && lines.length < maxL) lines.push(cur);
    return lines;
  },

  draw(forExport) {
    const cv = document.getElementById("hkCovCv");
    if (!cv) return;
    cv.width = 1080; cv.height = 1920;
    const ctx = cv.getContext("2d");
    const th = this.themes[this._th] || this.themes.cyber;
    const badge = (document.getElementById("hkCovBg")?.value || "HOOK 3 DETIK").trim().toUpperCase().slice(0, 28);
    const title = (document.getElementById("hkCovTt")?.value || "JUDUL COVER VIRAL").trim();
    const sub = (document.getElementById("hkCovSb")?.value || "Simpan video ini sebelum lupa").trim().slice(0, 56);

    const g = ctx.createLinearGradient(0, 0, 1080, 1920);
    g.addColorStop(0, th.b1); g.addColorStop(1, th.b2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);

    const rg = ctx.createRadialGradient(480, 860, 40, 480, 860, 620);
    rg.addColorStop(0, th.ac + "33"); rg.addColorStop(1, "transparent");
    ctx.fillStyle = rg; ctx.fillRect(0, 0, 1080, 1920);

    const cx = 485;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (badge) {
      ctx.font = "800 38px system-ui,-apple-system,sans-serif";
      const bw = Math.min(720, ctx.measureText(badge).width + 76);
      this.rRect(ctx, cx - bw / 2, 430, bw, 84, 42);
      ctx.fillStyle = th.pb; ctx.fill();
      ctx.strokeStyle = th.ac; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = th.pt; ctx.fillText(badge, cx, 472);
    }

    let fs = title.length > 52 ? 68 : (title.length > 34 ? 78 : 88);
    ctx.font = `900 ${fs}px system-ui,-apple-system,sans-serif`;
    const lines = this.wrap(ctx, title.toUpperCase(), 750, 5);
    const lh = Math.round(fs * 1.24);
    const startY = Math.round(860 - ((lines.length - 1) * lh) / 2);

    ctx.fillStyle = th.tx;
    ctx.shadowColor = "rgba(0,0,0,.45)";
    ctx.shadowBlur = 18;
    lines.forEach((ln, idx) => ctx.fillText(ln, cx, startY + idx * lh));
    ctx.shadowBlur = 0;

    this.rRect(ctx, cx - 140, startY + lines.length * lh - 10, 280, 12, 6);
    ctx.fillStyle = th.ac; ctx.fill();

    if (sub) {
      ctx.font = "700 40px system-ui,-apple-system,sans-serif";
      ctx.fillStyle = th.sb;
      const sl = this.wrap(ctx, sub, 740, 2);
      sl.forEach((ln, idx) => ctx.fillText(ln, cx, 1265 + idx * 54));
    }

    if (!forExport && this._safe) {
      ctx.fillStyle = "rgba(239,68,68,.26)";
      ctx.fillRect(0, 0, 1080, 260);
      ctx.fillRect(890, 660, 190, 800);
      ctx.fillRect(0, 1460, 1080, 460);
      ctx.strokeStyle = "#34d399"; ctx.lineWidth = 6; ctx.setLineDash([18, 12]);
      ctx.strokeRect(70, 270, 810, 1180);
      ctx.setLineDash([]);
      ctx.font = "700 32px monospace"; ctx.fillStyle = "#fecaca";
      ctx.fillText("AREA HEADER (TERTUTUP)", 540, 130);
      ctx.fillText("AREA CAPTION & AUDIO", 540, 1690);
      ctx.fillStyle = "#6ee7b7";
      ctx.fillText("ZONA AMAN TIKTOK / REELS", 475, 315);
    }
  },

  ensureModal() {
    if (document.getElementById("hkCovOv")) return;
    this.injectCSS();
    const ov = document.createElement("div");
    ov.id = "hkCovOv";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.innerHTML =
      '<div class="hk-cov-dlg">' +
      '  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
      '    <strong style="font-size:.84rem;color:#fbcfe8;">🎨 Cover 9:16 & Safe-Zone</strong>' +
      '    <button type="button" id="hkCovCls" class="hk-btn" style="padding:4px 9px;">✕</button>' +
      '  </div>' +
      '  <canvas id="hkCovCv"></canvas>' +
      '  <div class="hk-cov-ths" id="hkCovThs">' +
           Object.entries(this.themes).map(([k, v]) => `<button type="button" class="hk-cov-th${k === this._th ? " on" : ""}" data-th="${k}">${v.n}</button>`).join("") +
      '  </div>' +
      '  <input type="text" id="hkCovBg" class="hk-cov-in" placeholder="Badge atas (misal: WAJIB TAHU!)" aria-label="Badge Cover">' +
      '  <textarea id="hkCovTt" class="hk-cov-in" rows="2" placeholder="Judul utama cover..." aria-label="Judul Cover"></textarea>' +
      '  <input type="text" id="hkCovSb" class="hk-cov-in" placeholder="Subjudul singkat..." aria-label="Subjudul Cover">' +
      '  <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">' +
      '    <button type="button" id="hkCovDl" class="hk-btn hk-btn-play">⬇️ Unduh PNG 1080×1920</button>' +
      '    <label style="display:inline-flex;align-items:center;gap:5px;font-size:.72rem;color:#6ee7b7;cursor:pointer;margin-left:auto;">' +
      '      <input type="checkbox" id="hkCovSf" checked> 📱 Safe-Zone' +
      '    </label>' +
      '  </div>' +
      '</div>';
    document.body.appendChild(ov);

    document.getElementById("hkCovCls").onclick = () => ov.classList.remove("on");
    ov.onclick = e => { if (e.target === ov) ov.classList.remove("on"); };
    ["hkCovBg", "hkCovTt", "hkCovSb"].forEach(id => { document.getElementById(id).oninput = () => this.draw(false); });
    document.getElementById("hkCovSf").onchange = e => { this._safe = e.target.checked; this.draw(false); };
    document.getElementById("hkCovThs").onclick = e => {
      const b = e.target.closest("[data-th]");
      if (!b) return;
      this._th = b.dataset.th;
      document.querySelectorAll(".hk-cov-th").forEach(x => x.classList.toggle("on", x === b));
      this.draw(false);
    };
    document.getElementById("hkCovDl").onclick = () => this.download();
  },

  download() {
    const cv = document.getElementById("hkCovCv");
    if (!cv) return;
    this.draw(true);
    const go = url => {
      const a = document.createElement("a");
      a.href = url; a.download = "cover-916-hook.png";
      document.body.appendChild(a); a.click(); a.remove();
      if (url.startsWith("blob:")) setTimeout(() => URL.revokeObjectURL(url), 1500);
      this.draw(false);
      window.GS.UI?.toast("🎨 Cover 9:16 HD (tanpa garis safe-zone) diunduh!");
    };
    if (cv.toBlob) cv.toBlob(b => go(b ? URL.createObjectURL(b) : cv.toDataURL("image/png")), "image/png");
    else go(cv.toDataURL("image/png"));
  },

  open(i) {
    this.ensureModal();
    const h = this._hooks[i] || {};
    const raw = document.getElementById("ed-" + i)?.value?.trim() || h.text || "";
    const shortOv = window.GS.PACK?.makeOverlay ? window.GS.PACK.makeOverlay(raw) : raw.split(/\s+/).slice(0, 8).join(" ");
    document.getElementById("hkCovBg").value = String(h.label || "WAJIB TAHU!").replace(/[#\d]+/g, "").trim().slice(0, 22) || "HOOK 3 DETIK";
    document.getElementById("hkCovTt").value = shortOv || raw.slice(0, 60);
    document.getElementById("hkCovSb").value = "Tonton sampai habis — simpan biar gak lupa";
    document.getElementById("hkCovOv").classList.add("on");
    this.draw(false);
  },

  attach(res, hooks) {
    this.injectCSS();
    this._hooks = hooks || [];
    this._hooks.forEach((_, i) => {
      const card = document.getElementById("ed-" + i)?.closest(".hk-card");
      const acts = card?.querySelector(".hk-acts");
      if (!acts || document.getElementById("cov-" + i)) return;
      const b = document.createElement("button");
      b.type = "button"; b.id = "cov-" + i; b.className = "hk-btn hk-btn-cov";
      b.textContent = "🎨 Cover";
      b.onclick = () => this.open(i);
      acts.appendChild(b);
    });
  }
};

(() => {
  const GS = window.GS;
  if (GS.RN && GS.RN.renderAll) {
    const orig = GS.RN.renderAll;
    GS.RN.renderAll = function(res, ui, hooks) {
      const r = orig.apply(this, arguments);
      try { GS.COV.attach(res, hooks); } catch {}
      return r;
    };
  }
})();
// === AKHIR FILE ===
                          
