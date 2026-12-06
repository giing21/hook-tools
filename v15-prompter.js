window.GS = window.GS || {};
window.GS.PRM = {
  _res: null, _hooks: [], _raf: null, _cdT: null,
  _run: false, _fs: 28, _spd: 1.1, _mir: false, _t0: 0,

  injectSEO() {
    if (document.getElementById("hkSeoLd")) return;
    const sc = document.createElement("script");
    sc.id = "hkSeoLd";
    sc.type = "application/ld+json";
    sc.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Auto-Hook Generator 3 Detik Pro",
      url: "https://giing.mobie.in/hook-generator",
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Web, Android, iOS",
      inLanguage: "id-ID",
      description: "Studio AI kreator Indonesia untuk meracik 5 hook viral 3 detik, kurva retensi, radar anti-shadowban, subtitle SRT CapCut, audio MP3, dan teleprompter siap rekam gratis tanpa login.",
      offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" }
    });
    document.head.appendChild(sc);
  },

  injectCSS() {
    if (document.getElementById("hkPrmCss")) return;
    const s = document.createElement("style");
    s.id = "hkPrmCss";
    s.textContent =
      ".hk-btn-prm{background:rgba(56,189,248,.16)!important;border-color:rgba(56,189,248,.48)!important;color:#bae6fd!important}" +
      ".hk-btn-pck{background:rgba(168,85,247,.16)!important;border-color:rgba(192,132,252,.45)!important;color:#e9d5ff!important}" +
      "#hkPrmOv{position:fixed;inset:0;z-index:99999;background:#050914;color:#f8fafc;display:none;flex-direction:column;font-family:system-ui,-apple-system,sans-serif}" +
      "#hkPrmOv.on{display:flex}" +
      ".hk-prm-top{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px 14px;background:#0d1528;border-bottom:1px solid rgba(255,255,255,.1)}" +
      ".hk-prm-tm{font-family:ui-monospace,monospace;font-size:.82rem;font-weight:700;padding:4px 10px;border-radius:999px;background:rgba(16,185,129,.18);color:#6ee7b7}" +
      ".hk-prm-tm.warn{background:rgba(245,158,11,.22);color:#fde68a}" +
      ".hk-prm-stage{position:relative;flex:1;overflow-y:auto;padding:24px 18px 180px;-webkit-overflow-scrolling:touch}" +
      ".hk-prm-guide{position:sticky;top:32%;left:0;right:0;height:2px;background:rgba(34,211,238,.35);pointer-events:none}" +
      ".hk-prm-txt{white-space:pre-line;line-height:1.55;font-weight:700;max-width:640px;margin:0 auto;transition:transform .15s}" +
      ".hk-prm-txt.mir{transform:scaleX(-1)}" +
      ".hk-prm-hook{color:#67e8f9;display:block;margin-bottom:20px;padding-bottom:14px;border-bottom:1px dashed rgba(103,232,249,.35)}" +
      ".hk-prm-cd{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(5,9,20,.84);font-size:4.2rem;font-weight:900;color:#38bdf8;z-index:3}" +
      ".hk-prm-cd.on{display:flex}" +
      ".hk-prm-bar{display:flex;flex-wrap:wrap;justify-content:center;gap:7px;padding:11px 12px 16px;background:#0d1528;border-top:1px solid rgba(255,255,255,.1)}" +
      ".hk-prm-b{padding:8px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:#17223a;color:#e2e8f0;font-size:.78rem;font-weight:700;cursor:pointer}" +
      ".hk-prm-b.pri{background:#0284c7;border-color:#38bdf8;color:#fff}";
    document.head.appendChild(s);
  },

  ensureModal() {
    if (document.getElementById("hkPrmOv")) return;
    this.injectCSS();
    const ov = document.createElement("div");
    ov.id = "hkPrmOv";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-label", "Teleprompter 3 Detik");
    ov.innerHTML =
      '<div class="hk-prm-top">' +
      '  <span style="font-size:.82rem;font-weight:700;color:#bae6fd;">🎬 Teleprompter 3-Detik</span>' +
      '  <span id="hkPrmTm" class="hk-prm-tm">0.0 dtk • Hook ≤ 3.5 dtk</span>' +
      '  <button type="button" id="hkPrmCls" class="hk-prm-b" aria-label="Tutup Teleprompter">✕ Tutup</button>' +
      '</div>' +
      '<div id="hkPrmStage" class="hk-prm-stage">' +
      '  <div class="hk-prm-guide"></div>' +
      '  <div id="hkPrmTxt" class="hk-prm-txt"></div>' +
      '  <div id="hkPrmCd" class="hk-prm-cd">3</div>' +
      '</div>' +
      '<div class="hk-prm-bar">' +
      '  <button type="button" id="hkPrmGo" class="hk-prm-b pri">▶ Mulai 3-2-1</button>' +
      '  <button type="button" id="hkPrmRst" class="hk-prm-b">↻ Ulang</button>' +
      '  <button type="button" id="hkPrmSm" class="hk-prm-b" aria-label="Perkecil huruf">A-</button>' +
      '  <button type="button" id="hkPrmLg" class="hk-prm-b" aria-label="Perbesar huruf">A+</button>' +
      '  <button type="button" id="hkPrmMir" class="hk-prm-b">🪞 Mirror</button>' +
      '</div>';
    document.body.appendChild(ov);

    document.getElementById("hkPrmCls").onclick = () => this.close();
    document.getElementById("hkPrmGo").onclick = () => this.toggle();
    document.getElementById("hkPrmRst").onclick = () => this.reset();
    document.getElementById("hkPrmSm").onclick = () => this.setFont(this._fs - 3);
    document.getElementById("hkPrmLg").onclick = () => this.setFont(this._fs + 3);
    document.getElementById("hkPrmMir").onclick = () => {
      this._mir = !this._mir;
      document.getElementById("hkPrmTxt").classList.toggle("mir", this._mir);
    };
  },

  setFont(n) {
    this._fs = Math.max(18, Math.min(44, n));
    const el = document.getElementById("hkPrmTxt");
    if (el) el.style.fontSize = this._fs + "px";
  },

  stopLoop() {
    this._run = false;
    cancelAnimationFrame(this._raf);
    clearInterval(this._cdT);
    const cd = document.getElementById("hkPrmCd");
    if (cd) cd.classList.remove("on");
    const btn = document.getElementById("hkPrmGo");
    if (btn) btn.textContent = "▶ Mulai";
  },

  reset() {
    this.stopLoop();
    const st = document.getElementById("hkPrmStage");
    if (st) st.scrollTop = 0;
    const tm = document.getElementById("hkPrmTm");
    if (tm) { tm.textContent = "0.0 dtk • Hook ≤ 3.5 dtk"; tm.classList.remove("warn"); }
  },

  toggle() {
    if (this._run) return this.stopLoop();
    const cd = document.getElementById("hkPrmCd");
    const st = document.getElementById("hkPrmStage");
    const tm = document.getElementById("hkPrmTm");
    const btn = document.getElementById("hkPrmGo");
    let left = 3;
    cd.textContent = "3";
    cd.classList.add("on");
    btn.textContent = "⏸ Jeda";
    clearInterval(this._cdT);
    this._cdT = setInterval(() => {
      left--;
      if (left > 0) { cd.textContent = String(left); return; }
      clearInterval(this._cdT);
      cd.classList.remove("on");
      this._run = true;
      this._t0 = performance.now();
      let last = this._t0;
      const tick = now => {
        if (!this._run) return;
        const dt = (now - last) / 1000;
        last = now;
        const elap = (now - this._t0) / 1000;
        if (tm) {
          tm.textContent = elap.toFixed(1) + (elap <= 3.5 ? " dtk • Zona Hook" : " dtk • Lanjut Isi");
          tm.classList.toggle("warn", elap > 3.5);
        }
        st.scrollTop += (34 * this._spd) * dt;
        if (st.scrollTop + st.clientHeight >= st.scrollHeight - 4) return this.stopLoop();
        this._raf = requestAnimationFrame(tick);
      };
      this._raf = requestAnimationFrame(tick);
    }, 650);
  },

  open(i) {
    this.ensureModal();
    const hook = document.getElementById("ed-" + i)?.value?.trim() || this._hooks[i]?.text || "";
    const script = String(this._hooks[i]?.script || "").trim();
    const rEl = document.getElementById("rateRange");
    this._spd = rEl ? parseFloat(rEl.value || "1.1") : 1.1;

    const txt = document.getElementById("hkPrmTxt");
    txt.innerHTML = "";
    const sp = document.createElement("span");
    sp.className = "hk-prm-hook";
    sp.textContent = "🎯 HOOK 3 DETIK:\n" + hook;
    txt.appendChild(sp);
    if (script) {
      const body = document.createElement("div");
      body.textContent = script;
      txt.appendChild(body);
    }
    this.setFont(this._fs);
    this.reset();
    document.getElementById("hkPrmOv").classList.add("on");
  },

  close() {
    this.stopLoop();
    document.getElementById("hkPrmOv")?.classList.remove("on");
  },

  copyPack(i) {
    const GS = window.GS;
    const h = this._hooks[i] || {};
    const hook = document.getElementById("ed-" + i)?.value?.trim() || h.text || "";
    const ov = GS.PACK?.makeOverlay ? GS.PACK.makeOverlay(hook) : "";
    const tags = Array.isArray(this._res?.hashtags) ? this._res.hashtags.join(" ") : "";
    const pin = document.getElementById("hkPinEd")?.value?.trim() || "";
    const pack = [
      "=== PAKET PRODUKSI KONTEN (3 DETIK PRO) ===",
      `[HOOK 0-3 DTK]\n${hook}`,
      ov ? `[TEKS OVERLAY LAYAR 0-2 DTK]\n${ov}` : "",
      h.intonation ? `[INTONASI]\n${h.intonation}` : "",
      h.visual ? `[ARAHAN VISUAL]\n${h.visual}` : "",
      h.script ? `[SKRIP / CAPTION]\n${h.script}` : "",
      tags ? `[HASHTAG]\n${tags}` : "",
      pin ? `[PINNED COMMENT]\n${pin}` : ""
    ].filter(Boolean).join("\n\n");
    GS.UI?.copyText(pack, "📦 Paket produksi lengkap disalin!");
  },

  attach(res, hooks) {
    this._res = res;
    this._hooks = hooks || [];
    this.injectCSS();
    this._hooks.forEach((_, i) => {
      const card = document.getElementById("ed-" + i)?.closest(".hk-card");
      const acts = card?.querySelector(".hk-acts");
      if (!acts) return;
      if (!document.getElementById("prm-" + i)) {
        const b1 = document.createElement("button");
        b1.type = "button"; b1.id = "prm-" + i; b1.className = "hk-btn hk-btn-prm";
        b1.textContent = "🎬 Prompter";
        b1.onclick = () => this.open(i);
        acts.appendChild(b1);
      }
      if (!document.getElementById("pck-" + i)) {
        const b2 = document.createElement("button");
        b2.type = "button"; b2.id = "pck-" + i; b2.className = "hk-btn hk-btn-pck";
        b2.textContent = "📦 Paket";
        b2.onclick = () => this.copyPack(i);
        acts.appendChild(b2);
      }
    });
  }
};

(() => {
  const GS = window.GS;
  GS.PRM.injectSEO();
  if (GS.RN && GS.RN.renderAll) {
    const orig = GS.RN.renderAll;
    GS.RN.renderAll = function(res, ui, hooks) {
      const r = orig.apply(this, arguments);
      GS.PRM.attach(res, hooks);
      return r;
    };
  }
})();
// === AKHIR FILE ===
                                    
