window.GS = window.GS || {};
window.GS.LOC = {
  _lastText: "",
  months: {
    jan: "Januari", feb: "Februari", mar: "Maret", apr: "April",
    may: "Mei", jun: "Juni", jul: "Juli", aug: "Agustus",
    sep: "September", oct: "Oktober", nov: "November", dec: "Desember"
  },

  localize(str) {
    let s = String(str || "");
    const mRe = "Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t|tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?";
    const r1 = new RegExp(`\\b(${mRe})\\.?\\s+(\\d{1,2})\\b`, "gi");
    const r2 = new RegExp(`\\b(\\d{1,2})\\s+(${mRe})\\.?\\b`, "gi");
    s = s.replace(r1, (_, m, d) => `${d} ${this.months[m.slice(0, 3).toLowerCase()] || m}`);
    s = s.replace(r2, (_, d, m) => `${d} ${this.months[m.slice(0, 3).toLowerCase()] || m}`);
    s = s.replace(/\b(?:UTC|GMT)\s*\+?\s*7\b/gi, "WIB")
         .replace(/\b(?:UTC|GMT)\s*\+?\s*8\b/gi, "WITA")
         .replace(/\b(?:UTC|GMT)\s*\+?\s*9\b/gi, "WIT")
         .replace(/\b(\d+(?:[.,]\d+)?)\s*K\b/gi, "$1 ribu")
         .replace(/\b(\d+(?:[.,]\d+)?)\s*M\b/g, "$1 juta");
    return s;
  },

  mountFitBtn() {
    const rv = document.getElementById("rateVal");
    if (!rv || document.getElementById("hkFitBtn")) return;
    const b = document.createElement("button");
    b.type = "button";
    b.id = "hkFitBtn";
    b.className = "hk-chip";
    b.style.cssText = "margin-left:6px;padding:2px 8px;font-size:.67rem;border-color:#22d3ee;color:#67e8f9;";
    b.textContent = "🎯 Auto-Fit 3,5 dtk";
    b.onclick = () => this.autoFit();
    rv.parentElement.appendChild(b);
  },

  autoFit() {
    const ae = document.activeElement;
    const txt = (ae && ae.classList && ae.classList.contains("hk-editor") && ae.value)
      || document.getElementById("ed-0")?.value
      || this._lastText;
    const UI = window.GS.UI;
    if (!txt || !txt.trim()) return UI?.toast("Buat hook dulu lalu tekan Auto-Fit.");
    const words = txt.trim().split(/\s+/).filter(Boolean).length;
    const ideal = words / (2.95 * 3.5);
    const snapped = Math.max(0.85, Math.min(1.4, Math.round(ideal * 20) / 20));
    const rng = document.getElementById("rateRange");
    if (rng) {
      rng.value = snapped.toFixed(2);
      rng.dispatchEvent(new Event("input"));
    }
    const sec = (words / (2.95 * snapped)).toFixed(1);
    UI?.toast(`🎯 Speed dikunci ke ${snapped.toFixed(2)}x (~${sec} dtk)!`);
  }
};

(() => {
  const GS = window.GS;
  if (GS.VR && GS.VR.normTTS) {
    const origNorm = GS.VR.normTTS.bind(GS.VR);
    GS.VR.normTTS = s => origNorm(GS.LOC.localize(s))
      .replace(/\bKIC\s*(\d+)/gi, "ka i ce $1")
      .replace(/\bFMVP\b/gi, "ef em vi pi")
      .replace(/\bHoK\b/g, "ha o ka")
      .replace(/\bMLBB\b/gi, "em el be be");
  }
  if (GS.CTX && GS.CTX.parse) {
    const origParse = GS.CTX.parse.bind(GS.CTX);
    GS.CTX.parse = raw => {
      const p = origParse(raw);
      if (p.dateLoc) p.dateLoc = GS.LOC.localize(p.dateLoc);
      if (p.subject) p.subject = GS.LOC.localize(p.subject);
      return p;
    };
  }
  if (GS.UI && GS.UI.boot) {
    const origBoot = GS.UI.boot;
    GS.UI.boot = function() {
      const res = origBoot.apply(this, arguments);
      GS.LOC.mountFitBtn();
      return res;
    };
  }
  if (GS.RN && GS.RN.renderAll) {
    const origRn = GS.RN.renderAll;
    GS.RN.renderAll = function(res, ui, hooks, ctx) {
      GS.LOC._lastText = hooks?.[0]?.text || "";
      return origRn.apply(this, arguments);
    };
  }
})();
// === AKHIR FILE ===

