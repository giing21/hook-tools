window.GS = window.GS || {};
window.GS.UI = {
  _tpRaf: null, _tpRun: false, _tpSpd: 0.75, _tpFIdx: 1, _tpFonts: [22, 28, 34], _tpPos: 0, _tpLast: 0,
  _loopRaf: null, _halfW: 0, _hasHist: false, _paused: false, _off: 0,

  esc(s) { return String(s || "").replace(/[&<>"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[m])); },
  toast(msg) {
    let t = document.getElementById("hkToast");
    if (!t) { t = document.createElement("div"); t.id = "hkToast"; t.className = "hk-toast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show"); clearTimeout(this._tt);
    this._tt = setTimeout(() => t.classList.remove("show"), 2600);
  },
  copyText(str, okMsg = "Disalin!") {
    const txt = String(str || ""), fb = () => {
      try { const ta = document.createElement("textarea"); ta.value = txt; ta.setAttribute("readonly",""); ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0"; document.body.appendChild(ta); ta.focus(); ta.select(); const ok = document.execCommand("copy"); ta.remove(); this.toast(ok ? okMsg : "Gagal salin otomatis."); }
      catch { this.toast("Gagal salin otomatis."); }
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(() => this.toast(okMsg)).catch(fb); else fb();
  },
  injectCSS() {
    if (document.getElementById("hkAllCss")) return;
    const s = document.createElement("style"); s.id = "hkAllCss";
    s.textContent =
      "#cfgToggleBtn,#cfgPanel{display:none!important}.hk-qp{font-size:.71rem;font-weight:700;padding:3px 10px;border-radius:999px;background:rgba(34,211,238,.14);color:#67e8f9;border:1px solid rgba(34,211,238,.35)}.hk-qp.low{background:rgba(245,158,11,.16);color:#fcd34d;border-color:rgba(245,158,11,.4)}.hk-qp.zero{background:rgba(239,68,68,.18);color:#fca5a5;border-color:rgba(239,68,68,.45)}" +
      ".hk-vp{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;padding:7px 9px;border-radius:9px;background:rgba(15,23,42,.78);border:1px solid rgba(34,211,238,.2);font-size:.71rem;color:#cbd5e1}.hk-vp b{color:#34d399}.hk-curve-wrap{width:100%;margin-top:4px;background:rgba(8,13,24,.7);border-radius:8px;padding:4px 6px}.hk-curve-svg{width:100%;height:42px;display:block}" +
      ".hk-radar{display:none;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;padding:7px 10px;border-radius:9px;background:rgba(239,68,68,.14);border:1px solid rgba(239,68,68,.42);font-size:.72rem;color:#fecaca}.hk-radar.on{display:flex}.hk-radar-btn{padding:4px 10px;border-radius:999px;border:1px solid #34d399;background:rgba(16,185,129,.22);color:#6ee7b7;font-size:.71rem;font-weight:700;cursor:pointer;flex-shrink:0}" +
      ".hk-btn-boost{background:rgba(168,85,247,.18)!important;border-color:rgba(192,132,252,.5)!important;color:#e9d5ff!important}.hk-btn-cap{background:rgba(16,185,129,.16)!important;border-color:rgba(52,211,153,.45)!important;color:#6ee7b7!important}.hk-btn.saved{background:rgba(245,158,11,.22)!important;border-color:#f59e0b!important;color:#fde68a!important}" +
      ".hk-tgw{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}.hk-tgp{font-size:.7rem;padding:3px 8px;border-radius:999px;background:rgba(99,102,241,.16);color:#c7d2fe;border:1px solid rgba(99,102,241,.3)}.hk-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none}" +
      ".hk-beat-wrap{margin-top:8px;padding-top:8px;border-top:1px dashed rgba(255,255,255,.1)}.hk-beat-lbl{display:block;font-size:.74rem;font-weight:600;color:#cbd5e1;margin-bottom:6px}.hk-beat-row{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}.hk-beat-btn{flex:1 1 auto;padding:6px 8px;font-size:.73rem;font-weight:600;border-radius:8px;border:1px solid rgba(255,255,255,.12);background:#1a2338;color:#94a3b8;cursor:pointer}.hk-beat-btn.active{background:rgba(34,211,238,.16);border-color:#22d3ee;color:#67e8f9}" +
      ".hk-pin-box,.hk-mo-box{background:#11192c;border:1px solid rgba(168,85,247,.38);border-radius:14px;padding:12px;margin-bottom:12px}.hk-mo-box{border-color:rgba(52,211,153,.35)}.hk-pin-head,.hk-ab-head{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px}.hk-pin-tabs{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px}.hk-pin-tab{padding:5px 10px;font-size:.72rem;font-weight:600;border-radius:999px;border:1px solid rgba(255,255,255,.12);background:#1a2338;color:#94a3b8;cursor:pointer}.hk-pin-tab.active{background:rgba(168,85,247,.24);border-color:#c084fc;color:#f3e8ff}" +
      ".hk-pin-ed,.hk-mo-ed{width:100%;min-height:58px;resize:vertical;background:#0b1220;color:#f1f5f9;border:1px solid rgba(255,255,255,.1);border-radius:9px;padding:9px;font-size:.82rem;font-family:inherit;margin-bottom:8px}.hk-mo-ed{min-height:110px;line-height:1.5;margin-top:6px}.hk-pin-acts{display:flex;gap:6px;flex-wrap:wrap}" +
      ".hk-ab-box{background:linear-gradient(180deg,rgba(99,102,241,.11),#11192c);border:1px solid rgba(34,211,238,.36);border-radius:14px;padding:12px;margin-bottom:12px}.hk-ab-sel{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}.hk-ab-sel select{padding:7px 9px;font-size:.77rem;border-radius:9px;background:#1a2338;color:#f1f5f9;border:1px solid rgba(255,255,255,.12)}.hk-ab-row{margin-bottom:7px;font-size:.72rem;color:#cbd5e1}.hk-ab-bars{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:3px}.hk-ab-track{height:6px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden}.hk-ab-track i{display:block;height:100%;border-radius:99px}.hk-ab-win{margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(16,185,129,.14);border:1px solid rgba(16,185,129,.42);font-size:.76rem;color:#a7f3d0}" +
      ".hk-ov-bar{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;padding:6px 9px;border-radius:8px;background:rgba(245,158,11,.1);border:1px solid rgba(245,158,11,.32);font-size:.72rem;color:#fde68a}.hk-sb-box{display:none;margin-top:8px;padding:9px;border-radius:9px;background:#0b1323;border:1px dashed rgba(34,211,238,.35);font-size:.75rem;color:#cbd5e1;line-height:1.55}.hk-sb-box.open{display:block}.hk-sb-box b{color:#67e8f9}" +
      ".hk-clk-bar{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;padding:7px 11px;margin-bottom:10px;border-radius:10px;background:#0e1729;border:1px solid rgba(99,102,241,.3);font-size:.71rem;color:#cbd5e1}.hk-clk-bar b{color:#67e8f9}.hk-vlt-panel{display:none;background:#111a2e;border:1px solid rgba(34,211,238,.35);border-radius:12px;padding:11px;margin-bottom:11px}.hk-vlt-panel.open{display:block}.hk-vlt-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px}@media(max-width:560px){.hk-vlt-row{grid-template-columns:1fr}}" +
      ".hk-mode-tabs{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:12px}.hk-mtab{padding:8px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.12);background:#1a2338;color:#94a3b8;font-size:.78rem;font-weight:700;cursor:pointer}.hk-mtab.on{background:rgba(34,211,238,.16);border-color:#22d3ee;color:#67e8f9}.hk-mtab.re.on{background:rgba(244,63,94,.18);border-color:#fb7185;color:#fecdd3}.hk-re-sub{display:none;margin-bottom:10px;padding:9px;border-radius:10px;background:rgba(244,63,94,.08);border:1px dashed rgba(251,113,133,.4);font-size:.75rem;color:#fecdd3}.hk-re-sub.on{display:block}.hk-oto-box{background:linear-gradient(180deg,rgba(244,63,94,.13),#131a2a);border:1px solid rgba(251,113,133,.45);border-radius:14px;padding:12px;margin-bottom:12px;font-size:.77rem;color:#e2e8f0}.hk-oto-list{margin:6px 0 0 16px;padding:0;color:#fecdd3}" +
      "#hkTpM{position:fixed;inset:0;background:rgba(4,7,14,.97);z-index:99999;display:none;flex-direction:column;padding:16px;color:#fff;font-family:system-ui,sans-serif}#hkTpM.open{display:flex!important}#hkTpSc{flex:1;overflow-y:auto;font-weight:700;line-height:1.55;padding:14vh 8px 42vh;text-align:center;font-size:26px;white-space:pre-line}#hkTpSc.mir{transform:scaleX(-1)}.hk-tpc{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;padding-top:10px;border-top:1px solid rgba(255,255,255,.14)}.hk-tpc button{padding:9px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:#1a2338;color:#fff;font-size:.8rem;font-weight:600;cursor:pointer}.hk-tpc .pri{background:#0891b2;border-color:#22d3ee}";
    document.head.appendChild(s);
  },
  cleanLabels() {
    const q = sel => document.querySelector(sel);
    if (q(".hk-badge")) q(".hk-badge").textContent = "CREATOR STUDIO • TEKS & AUDIO";
    if (q(".hk-hero p")) q(".hk-hero p").textContent = "Tulis ide konten atau tempel pengumuman — dapatkan 5 kalimat pembuka memikat, variasi caption, subtitle SRT, dan audio MP3.";
    const ai = document.getElementById("aiModeSelect");
    if (ai) { if (q('label[for="aiModeSelect"]')) q('label[for="aiModeSelect"]').textContent = "Mode Analisis"; ai.innerHTML = '<option value="smart">Mode Cerdas (Rekomendasi)</option><option value="local">Mode Ringan (Tanpa Kuota)</option>'; }
    const vm = document.getElementById("voiceMode");
    if (vm) { if (q('label[for="voiceMode"]')) q('label[for="voiceMode"]').textContent = "2. Kualitas Suara"; vm.innerHTML = '<option value="studio">Suara Studio (HD + MP3)</option><option value="standard">Suara Standar (Cepat)</option>'; }
  },
  setupTP() {
    document.getElementById("hkTeleprompter")?.remove();
    if (document.getElementById("hkTpM")) return;
    const m = document.createElement("div"); m.id = "hkTpM";
    m.innerHTML = '<div style="display:flex;justify-content:space-between;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,.12);font-size:.8rem;color:#67e8f9;"><strong>🎥 Teleprompter</strong><span id="hkTpSpd">Speed: 0.75x</span></div><div id="hkTpSc"></div><div class="hk-tpc"><button type="button" id="tpPlay" class="pri">▶ Mulai Gulir</button><button type="button" id="tpSlow">− Pelan</button><button type="button" id="tpFast">+ Cepat</button><button type="button" id="tpFont">Aa Font</button><button type="button" id="tpMir">⇄ Mirror</button><button type="button" id="tpCls" style="background:#7f1d1d;">✕ Tutup</button></div>';
    document.body.appendChild(m);
    const sc = () => document.getElementById("hkTpSc");
    const stop = () => { this._tpRun = false; this._tpLast = 0; cancelAnimationFrame(this._tpRaf); const pb = document.getElementById("tpPlay"); if (pb) pb.textContent = "▶ Mulai Gulir"; };
    const step = now => {
      if (!this._tpRun) return;
      const el = sc(), dt = this._tpLast ? Math.min(50, now - this._tpLast) : 16.67; this._tpLast = now;
      if (el) { if (Math.abs(el.scrollTop - Math.floor(this._tpPos)) > 4) this._tpPos = el.scrollTop; this._tpPos += this._tpSpd * (dt / 16.67); el.scrollTop = Math.floor(this._tpPos); }
      this._tpRaf = requestAnimationFrame(step);
    };
    document.getElementById("tpPlay").onclick = () => { if (this._tpRun) return stop(); this._tpRun = true; this._tpLast = 0; this._tpPos = sc()?.scrollTop || 0; document.getElementById("tpPlay").textContent = "⏸ Jeda"; this._tpRaf = requestAnimationFrame(step); };
    document.getElementById("tpSlow").onclick = () => { this._tpSpd = Math.max(0.3, +(this._tpSpd - 0.25).toFixed(2)); document.getElementById("hkTpSpd").textContent = `Speed: ${this._tpSpd}x`; };
    document.getElementById("tpFast").onclick = () => { this._tpSpd = Math.min(2.5, +(this._tpSpd + 0.25).toFixed(2)); document.getElementById("hkTpSpd").textContent = `Speed: ${this._tpSpd}x`; };
    document.getElementById("tpFont").onclick = () => { this._tpFIdx = (this._tpFIdx + 1) % 3; if (sc()) sc().style.fontSize = this._tpFonts[this._tpFIdx] + "px"; };
    document.getElementById("tpMir").onclick = () => sc()?.classList.toggle("mir");
    document.getElementById("tpCls").onclick = () => { stop(); m.classList.remove("open"); document.body.style.overflow = ""; };
    this._stopTP = stop;
  },
  openTP(text) {
    this.setupTP(); this._stopTP();
    const el = document.getElementById("hkTpSc");
    if (el) { el.textContent = text; el.scrollTop = 0; el.style.fontSize = this._tpFonts[this._tpFIdx] + "px"; }
    this._tpPos = 0; document.getElementById("hkTpM").classList.add("open"); document.body.style.overflow = "hidden";
  },
  boot(pref, onPlat, onHist) {
    this.injectCSS(); this.cleanLabels(); this.setupTP();
    const $ = id => document.getElementById(id), sb = $("hkDot")?.closest(".hk-status-bar");
    if (sb && !$("hkQP")) {
      const qp = document.createElement("span"); qp.id = "hkQP"; qp.className = "hk-qp"; sb.appendChild(qp);
      const hw = document.createElement("div"); hw.className = "hk-hw-bar";
      hw.innerHTML = '<span>🛡️ Perlindungan Anti-Spam Aktif</span><span id="hkFps" class="hk-fps-pill">Siaga • Hemat</span>';
      sb.insertAdjacentElement("afterend", hw);
      const tk = document.createElement("div"); tk.id = "hkTkBox"; tk.className = "hk-ticker-box"; tk.style.display = "none";
      tk.innerHTML = '<div class="hk-ticker-head"><span>🕒 Riwayat Saya (Tap untuk pakai ulang)</span><button type="button" id="hkClrH" class="hk-chip" style="padding:2px 8px;font-size:.66rem;">Bersihkan</button></div><div class="hk-ticker-view" id="hkTkV"><div class="hk-ticker-track" id="hkTkT"></div></div>';
      hw.insertAdjacentElement("afterend", tk);
    }
    window.GS.VLT?.mount(pref?.platform || "tiktok");
    window.GS.LOC?.mountFitBtn();
    const gen = $("generateBtn");
    if (gen && !$("hkHpIn")) {
      const hp = document.createElement("div"); hp.className = "hk-hp"; hp.innerHTML = '<input id="hkHpIn" type="text" tabindex="-1" autocomplete="off">';
      gen.insertAdjacentElement("beforebegin", hp);
      const pr = document.createElement("div"); pr.className = "hk-plat-row";
      pr.innerHTML = [["tiktok","TikTok FYP"],["reels","IG Reels"],["shorts","YT Shorts"],["shopee","Shopee Video"]].map(([id, n]) => `<button type="button" class="hk-plat-btn${pref.platform === id ? " active" : ""}" data-p="${id}">${n}</button>`).join("");
      gen.insertAdjacentElement("beforebegin", pr);
      pr.onclick = e => { const b = e.target.closest("[data-p]"); if (!b) return; pr.querySelectorAll(".hk-plat-btn").forEach(x => x.classList.remove("active")); b.classList.add("active"); onPlat(b.dataset.p); };
    }
    if (gen && window.MutationObserver) {
      new MutationObserver(() => { if (window.GS.REH?.active && !gen.disabled && gen.textContent.includes("Buat 5 Hook")) gen.textContent = "🩺 Bedah Kebocoran & Buat 5 Re-Hook"; }).observe(gen, { childList: true });
    }
    const panel = gen.closest(".hk-panel") || gen.parentElement;
    let mp = $("hkMP");
    if (!mp) { mp = document.createElement("div"); mp.id = "hkMP"; mp.style.marginTop = "14px"; panel.insertAdjacentElement("afterend", mp); }
    mp.innerHTML = '<div id="hkBr" class="hk-brain" style="display:none;"></div><div id="hkHd" class="hk-status-bar" style="display:none;"><span>Edit teks langsung • <b>Skrip</b> isi+CTA • <b>SRT</b> subtitle CapCut</span></div><div id="hkAr"></div><div id="hkFv" class="hk-saved" style="display:none;margin-top:12px;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><strong style="font-size:.86rem;color:#fde68a;">★ Favorit Tersimpan (<span id="hkFvN">0</span>)</strong><button id="hkClrF" type="button" class="hk-chip">Hapus Semua</button></div><div id="hkFvL"></div></div>';
    ["brainBox","resultsHead","savedSection"].forEach(id => { if ($(id)) $(id).style.display = "none"; });
    if ($("resultsArea")) $("resultsArea").innerHTML = "";
    if ($("hkTkT")) $("hkTkT").onclick = e => { const it = e.target.closest("[data-t]"); if (it) onHist(it.dataset.t); };
    const vw = $("hkTkV");
    if (vw) {
      vw.addEventListener("pointerenter", () => this._paused = true); vw.addEventListener("pointerleave", () => this._paused = false);
      vw.addEventListener("touchstart", () => this._paused = true, { passive: true }); vw.addEventListener("touchend", () => setTimeout(() => this._paused = false, 1200), { passive: true });
    }
    document.addEventListener("visibilitychange", () => this.syncLoop());
    window.addEventListener("resize", () => { const tr = $("hkTkT"); if (tr && this._hasHist) this._halfW = tr.scrollWidth / 2; });
    return { brain: $("hkBr"), head: $("hkHd"), area: $("hkAr"), favBox: $("hkFv"), favL: $("hkFvL"), favN: $("hkFvN"), favClr: $("hkClrF") };
  },
  refreshQuota(rem, max) { const p = document.getElementById("hkQP"); if (!p) return; p.textContent = `Sisa Kuota: ${rem}/${max}`; p.className = "hk-qp" + (rem === 0 ? " zero" : rem <= 2 ? " low" : ""); },
  renderHist(list) {
    const b = document.getElementById("hkTkBox"), tr = document.getElementById("hkTkT"); if (!b || !tr) return;
    this._hasHist = list.length > 0;
    if (!this._hasHist) { b.style.display = "none"; this._halfW = 0; this.syncLoop(); return; }
    b.style.display = "block";
    const row = list.map(h => `<span class="hk-tick-item" data-t="${this.esc(h.topic)}"><b>${h.score}/100</b> ${this.esc(String(h.hook || "").slice(0, 46))}...</span>`).join("");
    tr.innerHTML = row + row; this._off = 0;
    requestAnimationFrame(() => { this._halfW = tr.scrollWidth / 2; this.syncLoop(); });
  },
  syncLoop() {
    cancelAnimationFrame(this._loopRaf); this._loopRaf = null;
    const p = document.getElementById("hkFps");
    if (!this._hasHist || document.hidden) { if (p) p.textContent = "Siaga • Hemat"; return; }
    const tr = document.getElementById("hkTkT"); let f = 0, lf = performance.now(), lt = lf;
    const tick = now => {
      if (!this._hasHist || document.hidden) { this._loopRaf = null; return; }
      f++; const dt = Math.min(48, now - lt); lt = now;
      if (now - lf >= 800) { if (p) p.textContent = `${Math.min(120, Math.round((f * 1000) / (now - lf)))} FPS`; f = 0; lf = now; }
      if (tr && !this._paused && this._halfW > 20) { this._off = (this._off + dt * 0.045) % this._halfW; tr.style.transform = `translate3d(${-this._off.toFixed(1)}px,0,0)`; }
      this._loopRaf = requestAnimationFrame(tick);
    };
    this._loopRaf = requestAnimationFrame(tick);
  }
};

window.GS.PRO = {
  _a: 0, _b: 1, _ctx: null,
  svgCurve(ret) {
    const y = v => Math.max(6, Math.min(34, Math.round(36 - (v / 100) * 30)));
    const y1 = y(ret.d1), y2 = y(ret.d2), y3 = y(ret.d3);
    return `<div class="hk-curve-wrap"><svg class="hk-curve-svg" viewBox="0 0 220 42" preserveAspectRatio="none"><polyline fill="none" stroke="#22d3ee" stroke-width="2.2" points="6,6 72,${y1} 142,${y2} 214,${y3}"/><circle cx="72" cy="${y1}" r="3" fill="#34d399"/><circle cx="142" cy="${y2}" r="3" fill="#22d3ee"/><circle cx="214" cy="${y3}" r="3" fill="#a78bfa"/><text x="66" y="${Math.max(10,y1-4)}" fill="#cbd5e1" font-size="8">${ret.d1}%</text><text x="136" y="${Math.max(10,y2-4)}" fill="#cbd5e1" font-size="8">${ret.d2}%</text><text x="192" y="${Math.max(10,y3-4)}" fill="#cbd5e1" font-size="8">${ret.d3}%</text></svg></div>`;
  },
  cleanCaption(it, tags = []) {
    let sc = String(it?.script || it?.text || "").trim();
    if (/\[VARIASI CAPTION[^\]]*\]/i.test(sc)) sc = sc.split(/\[VARIASI CAPTION[^\]]*\]/i)[1].trim();
    else sc = sc.replace(/\[(HOOK|JEMBATAN|ISI|CTA)[^\]]*\]\n?/gi, "\n").replace(/^Hashtag:\s*/gim, "").replace(/\n{3,}/g, "\n\n").trim();
    if (!sc.includes("#") && tags.length) sc += "\n\n" + tags.join(" ");
    return sc;
  },
  buildBundle(it, tags = []) {
    const pin = document.getElementById("hkPinEd")?.value?.trim() || "";
    return `HOOK LISAN (3 DETIK):\n${it.text}\n\nCAPTION SIAP POSTING:\n${this.cleanCaption(it, tags)}${pin ? "\n\nPINNED COMMENT:\n" + pin : ""}`;
  },
  metrics(text, rate, info, plat) {
    const m = window.GS.VR.predict(text, rate, info, plat), hits = window.GS.OPT ? window.GS.OPT.scan(text, plat).length : 0;
    return { score:m.score, thumb:m.ret.d1, hold:m.ret.d2, pacing:m.sec >= 2.2 && m.sec <= 4.1 ? 94 : m.sec <= 4.7 ? 74 : 46, safe
