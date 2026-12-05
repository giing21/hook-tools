window.GS = window.GS || {};
window.GS.PRO = {
  _a: 0,
  _b: 1,
  _ctx: null,

  injectCSS() {
    if (document.getElementById("hkProCss")) return;
    const s = document.createElement("style");
    s.id = "hkProCss";
    s.textContent =
      ".hk-curve-wrap{width:100%;margin-top:4px;background:rgba(8,13,24,.7);border-radius:8px;padding:4px 6px}" +
      ".hk-curve-svg{width:100%;height:42px;display:block}" +
      ".hk-ab-box{background:linear-gradient(180deg,rgba(99,102,241,.11),#11192c);border:1px solid rgba(34,211,238,.36);border-radius:14px;padding:12px;margin-bottom:12px}" +
      ".hk-ab-head{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px}" +
      ".hk-ab-sel{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}" +
      ".hk-ab-sel select{padding:7px 9px;font-size:.77rem;border-radius:9px;background:#1a2338;color:#f1f5f9;border:1px solid rgba(255,255,255,.12)}" +
      ".hk-ab-row{margin-bottom:7px;font-size:.72rem;color:#cbd5e1}" +
      ".hk-ab-bars{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:3px}" +
      ".hk-ab-track{height:6px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden}" +
      ".hk-ab-track i{display:block;height:100%;border-radius:99px}" +
      ".hk-ab-win{margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(16,185,129,.14);border:1px solid rgba(16,185,129,.42);font-size:.76rem;color:#a7f3d0}" +
      ".hk-btn-cap{background:rgba(16,185,129,.16)!important;border-color:rgba(52,211,153,.45)!important;color:#6ee7b7!important}";
    document.head.appendChild(s);
  },

  svgCurve(ret) {
    const y = v => Math.max(6, Math.min(34, Math.round(36 - (v / 100) * 30)));
    const y0 = 6, y1 = y(ret.d1), y2 = y(ret.d2), y3 = y(ret.d3);
    const pts = `6,${y0} 72,${y1} 142,${y2} 214,${y3}`;
    return (
      `<div class="hk-curve-wrap"><svg class="hk-curve-svg" viewBox="0 0 220 42" preserveAspectRatio="none">` +
      `<polyline fill="none" stroke="#22d3ee" stroke-width="2.2" points="${pts}"/>` +
      `<circle cx="72" cy="${y1}" r="3" fill="#34d399"/>` +
      `<circle cx="142" cy="${y2}" r="3" fill="#22d3ee"/>` +
      `<circle cx="214" cy="${y3}" r="3" fill="#a78bfa"/>` +
      `<text x="66" y="${Math.max(10, y1 - 4)}" fill="#cbd5e1" font-size="8">${ret.d1}%</text>` +
      `<text x="136" y="${Math.max(10, y2 - 4)}" fill="#cbd5e1" font-size="8">${ret.d2}%</text>` +
      `<text x="192" y="${Math.max(10, y3 - 4)}" fill="#cbd5e1" font-size="8">${ret.d3}%</text>` +
      `</svg></div>`
    );
  },

  // Ekstrak caption bersih siap tempel ke FB Reels / TikTok / IG tanpa label [HOOK]/[VARIASI]
  cleanCaption(it, tags = []) {
    let sc = String(it?.script || it?.text || "").trim();
    const hasVar = /\[VARIASI CAPTION[^\]]*\]/i.test(sc);
    if (hasVar) {
      sc = sc.split(/\[VARIASI CAPTION[^\]]*\]/i)[1].trim();
    } else {
      sc = sc
        .replace(/\[HOOK[^\]]*\]\n?/gi, "")
        .replace(/\[JEMBATAN[^\]]*\]\n?/gi, "\n")
        .replace(/\[ISI[^\]]*\]\n?/gi, "\n")
        .replace(/\[CTA[^\]]*\]\n?/gi, "\n")
        .replace(/^Hashtag:\s*/gim, "")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
    }
    if (!sc.includes("#") && tags.length) sc += "\n\n" + tags.join(" ");
    return sc;
  },

  buildBundle(it, tags = []) {
    const cap = this.cleanCaption(it, tags);
    const pin = document.getElementById("hkPinEd")?.value?.trim() || "";
    return [
      "HOOK LISAN (3 DETIK):",
      it.text,
      "",
      "CAPTION SIAP POSTING:",
      cap,
      pin ? "\nPINNED COMMENT:\n" + pin : ""
    ].filter(x => x !== "").join("\n");
  },

  metrics(text, rate, info, plat) {
    const VR = window.GS.VR, OPT = window.GS.OPT;
    const m = VR.predict(text, rate, info, plat);
    const hits = OPT ? OPT.scan(text, plat).length : 0;
    const pacing = m.sec >= 2.2 && m.sec <= 4.1 ? 94 : m.sec <= 4.7 ? 74 : 46;
    const safe = hits === 0 ? 96 : Math.max(25, 96 - hits * 38);
    return {
      score: m.score,
      thumb: m.ret.d1,
      hold: m.ret.d2,
      pacing,
      safe
    };
  },

  mountBattle(hooks, ctx) {
    this.injectCSS();
    this._ctx = { hooks, ...ctx };
    const anchor = document.getElementById("hkPinBox") || document.getElementById("hkBr");
    if (!anchor || !hooks || hooks.length < 2) return;

    // Default otomatis adu 2 skor tertinggi
    const ranked = hooks.map((h, i) => ({
      i, s: window.GS.VR.predict(h.text, ctx.rate, ctx.info, ctx.plat).score
    })).sort((x, y) => y.s - x.s);
    this._a = ranked[0].i;
    this._b = ranked[1].i;

    let box = document.getElementById("hkAbBox");
    if (!box) {
      box = document.createElement("div");
      box.id = "hkAbBox";
      box.className = "hk-ab-box";
      anchor.insertAdjacentElement("afterend", box);
    }
    this.paintBattle();
  },

  focusBattle(cardIdx) {
    if (!this._ctx || !this._ctx.hooks || this._ctx.hooks.length < 2) return;
    this._a = cardIdx;
    if (this._b === cardIdx) this._b = cardIdx === 0 ? 1 : 0;
    this.paintBattle();
    document.getElementById("hkAbBox")?.scrollIntoView({ behavior: "smooth", block: "center" });
  },

  refreshBattle(hooks, rate, info, plat) {
    if (!document.getElementById("hkAbBox") || !hooks || hooks.length < 2) return;
    this._ctx = { hooks, rate, info, plat };
    this.paintBattle();
  },

  paintBattle() {
    const box = document.getElementById("hkAbBox");
    const c = this._ctx;
    if (!box || !c || !c.hooks || c.hooks.length < 2) return;
    const UI = window.GS.UI;
    const hA = c.hooks[this._a] || c.hooks[0];
    const hB = c.hooks[this._b] || c.hooks[1];
    const mA = this.metrics(hA.text, c.rate, c.info, c.plat);
    const mB = this.metrics(hB.text, c.rate, c.info, c.plat);

    const opts = sel => c.hooks.map((h, i) =>
      `<option value="${i}"${i === sel ? " selected" : ""}>Opsi #${i + 1} — ${UI.esc(h.label.replace(/^\d+\.\s*/, "").slice(0, 22))}</option>`
    ).join("");

    const rows = [
      ["Daya Henti Jempol (0–1 dtk)", mA.thumb, mB.thumb],
      ["Ketegangan Penonton (1–2 dtk)", mA.hold, mB.hold],
      ["Pacing Golden Window", mA.pacing, mB.pacing],
      ["Keamanan Algoritma", mA.safe, mB.safe]
    ].map(([lbl, va, vb]) =>
      `<div class="hk-ab-row"><div style="display:flex;justify-content:space-between;"><span>${lbl}</span><span><b style="color:#22d3ee;">A:${va}%</b> vs <b style="color:#c084fc;">B:${vb}%</b></span></div>` +
      `<div class="hk-ab-bars"><div class="hk-ab-track"><i style="width:${va}%;background:#22d3ee"></i></div>` +
      `<div class="hk-ab-track"><i style="width:${vb}%;background:#c084fc"></i></div></div></div>`
    ).join("");

    const winLabel = mA.score === mB.score
      ? `Seri (${mA.score}/100) — Keduanya sama kuat, pilih sesuai intonasimu.`
      : mA.score > mB.score
        ? `🏆 Pemenang: Opsi #${this._a + 1} (${mA.score} vs ${mB.score}) — Unggul pada retensi & keamanan siap rekam.`
        : `🏆 Pemenang: Opsi #${this._b + 1} (${mB.score} vs ${mA.score}) — Unggul pada retensi & keamanan siap rekam.`;

    box.innerHTML =
      `<div class="hk-ab-head"><strong style="font-size:.82rem;color:#67e8f9;">⚔️ A/B Hook Battle Simulator</strong>` +
      `<span style="font-size:.69rem;color:#94a3b8;">Uji banding 2 opsi sebelum rekam</span></div>` +
      `<div class="hk-ab-sel"><select id="hkAbA">${opts(this._a)}</select><select id="hkAbB">${opts(this._b)}</select></div>` +
      rows + `<div class="hk-ab-win">${winLabel}</div>`;

    document.getElementById("hkAbA").onchange = e => { this._a = +e.target.value; this.paintBattle(); };
    document.getElementById("hkAbB").onchange = e => { this._b = +e.target.value; this.paintBattle(); };
  }
};
window.GS.PRO.injectCSS();
// === AKHIR FILE ===
  
