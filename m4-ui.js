window.GS = window.GS || {};
window.GS.UI = {
  _tpRaf: null, _tpRun: false, _tpSpd: 0.75, _tpFIdx: 1, _tpFonts: [22, 28, 34],
  _loopRaf: null, _halfW: 0, _hasHist: false, _paused: false, _off: 0,

  esc(s) {
    return String(s || "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  },

  toast(msg) {
    let t = document.getElementById("hkToast");
    if (!t) { t = document.createElement("div"); t.id = "hkToast"; t.className = "hk-toast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(this._tt);
    this._tt = setTimeout(() => t.classList.remove("show"), 2600);
  },

  // Anti-gagal copy di WebView (WA/FB/IG) dan HTTP
  copyText(str, okMsg = "Disalin!") {
    const txt = String(str || "");
    const fb = () => {
      try {
        const ta = document.createElement("textarea");
        ta.value = txt; ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
        document.body.appendChild(ta); ta.focus(); ta.select();
        const ok = document.execCommand("copy");
        ta.remove();
        this.toast(ok ? okMsg : "Gagal menyalin otomatis, salin manual.");
      } catch { this.toast("Gagal menyalin otomatis."); }
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(txt).then(() => this.toast(okMsg)).catch(fb);
    } else fb();
  },

  injectCSS() {
    if (document.getElementById("hkGuardCss")) return;
    const s = document.createElement("style"); s.id = "hkGuardCss";
    s.textContent = "#cfgToggleBtn,#cfgPanel{display:none!important}.hk-qp{font-size:.71rem;font-weight:700;padding:3px 10px;border-radius:999px;background:rgba(34,211,238,.14);color:#67e8f9;border:1px solid rgba(34,211,238,.35)}.hk-qp.low{background:rgba(245,158,11,.16);color:#fcd34d;border-color:rgba(245,158,11,.4)}.hk-qp.zero{background:rgba(239,68,68,.18);color:#fca5a5;border-color:rgba(239,68,68,.45)}.hk-vp{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;padding:7px 9px;border-radius:9px;background:rgba(15,23,42,.78);border:1px solid rgba(34,211,238,.2);font-size:.71rem;color:#cbd5e1}.hk-vp b{color:#34d399}.hk-vb{width:100%;height:5px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:3px}.hk-vb i{display:block;height:100%;background:linear-gradient(90deg,#6366f1,#22d3ee,#10b981);transition:width .25s}.hk-btn.saved{background:rgba(245,158,11,.22)!important;border-color:#f59e0b!important;color:#fde68a!important}.hk-tgw{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}.hk-tgp{font-size:.7rem;padding:3px 8px;border-radius:999px;background:rgba(99,102,241,.16);color:#c7d2fe;border:1px solid rgba(99,102,241,.3)}.hk-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none}#hkTpM{position:fixed;inset:0;background:rgba(4,7,14,.97);z-index:99999;display:none;flex-direction:column;padding:16px;color:#fff;font-family:system-ui,sans-serif}#hkTpM.open{display:flex!important}#hkTpSc{flex:1;overflow-y:auto;font-weight:700;line-height:1.55;padding:14vh 8px 42vh;text-align:center;font-size:26px;white-space:pre-line}#hkTpSc.mir{transform:scaleX(-1)}.hk-tpc{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;padding-top:10px;border-top:1px solid rgba(255,255,255,.14)}.hk-tpc button{padding:9px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:#1a2338;color:#fff;font-size:.8rem;font-weight:600;cursor:pointer}.hk-tpc .pri{background:#0891b2;border-color:#22d3ee}";
    document.head.appendChild(s);
  },

  cleanLabels() {
    const q = sel => document.querySelector(sel);
    if (q(".hk-badge")) q(".hk-badge").textContent = "CREATOR STUDIO • TEKS & AUDIO";
    if (q(".hk-hero p")) q(".hk-hero p").textContent = "Tulis ide kontenmu — dapatkan 5 kalimat pembuka memikat, skrip siap rekam, subtitle, dan audio MP3.";
    const ai = document.getElementById("aiModeSelect");
    if (ai) {
      if (q('label[for="aiModeSelect"]')) q('label[for="aiModeSelect"]').textContent = "Mode Analisis";
      ai.innerHTML = '<option value="smart">Mode Cerdas (Rekomendasi)</option><option value="local">Mode Ringan (Tanpa Kuota)</option>';
    }
    const vm = document.getElementById("voiceMode");
    if (vm) {
      if (q('label[for="voiceMode"]')) q('label[for="voiceMode"]').textContent = "2. Kualitas Suara";
      vm.innerHTML = '<option value="studio">Suara Studio (HD + MP3)</option><option value="standard">Suara Standar (Cepat)</option>';
    }
    const ti = document.getElementById("topicInput"); if (ti) ti.maxLength = 160;
  },

  setupTP() {
    const old = document.getElementById("hkTeleprompter"); if (old) old.remove();
    if (document.getElementById("hkTpM")) return;
    const m = document.createElement("div"); m.id = "hkTpM";
    m.innerHTML = '<div style="display:flex;justify-content:space-between;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,.12);font-size:.8rem;color:#67e8f9;"><strong>🎥 Teleprompter</strong><span id="hkTpSpd">Speed: Normal</span></div><div id="hkTpSc"></div><div class="hk-tpc"><button type="button" id="tpPlay" class="pri">▶ Mulai Gulir</button><button type="button" id="tpSlow">− Pelan</button><button type="button" id="tpFast">+ Cepat</button><button type="button" id="tpFont">Aa Font</button><button type="button" id="tpMir">⇄ Mirror</button><button type="button" id="tpCls" style="background:#7f1d1d;">✕ Tutup</button></div>';
    document.body.appendChild(m);
    const stop = () => { this._tpRun = false; cancelAnimationFrame(this._tpRaf); document.getElementById("tpPlay").textContent = "▶ Mulai Gulir"; };
    const step = () => { if (!this._tpRun) return; document.getElementById("hkTpSc").scrollTop += this._tpSpd; this._tpRaf = requestAnimationFrame(step); };
    document.getElementById("tpPlay").onclick = () => { if (this._tpRun) return stop(); this._tpRun = true; document.getElementById("tpPlay").textContent = "⏸ Jeda"; this._tpRaf = requestAnimationFrame(step); };
    document.getElementById("tpSlow").onclick = () => { this._tpSpd = Math.max(0.3, +(this._tpSpd - 0.25).toFixed(2)); document.getElementById("hkTpSpd").textContent = `Speed: ${this._tpSpd}x`; };
    document.getElementById("tpFast").onclick = () => { this._tpSpd = Math.min(2.5, +(this._tpSpd + 0.25).toFixed(2)); document.getElementById("hkTpSpd").textContent = `Speed: ${this._tpSpd}x`; };
    document.getElementById("tpFont").onclick = () => { this._tpFIdx = (this._tpFIdx + 1) % 3; document.getElementById("hkTpSc").style.fontSize = this._tpFonts[this._tpFIdx] + "px"; };
    document.getElementById("tpMir").onclick = () => document.getElementById("hkTpSc").classList.toggle("mir");
    document.getElementById("tpCls").onclick = () => { stop(); m.classList.remove("open"); document.body.style.overflow = ""; };
    this._stopTP = stop;
  },

  openTP(text) {
    this.setupTP(); this._stopTP();
    const sc = document.getElementById("hkTpSc");
    sc.textContent = text; sc.scrollTop = 0; sc.style.fontSize = this._tpFonts[this._tpFIdx] + "px";
    document.getElementById("hkTpM").classList.add("open");
    document.body.style.overflow = "hidden";
  },

  boot(pref, onPlat, onHist) {
    this.injectCSS(); this.cleanLabels(); this.setupTP();
    const $ = id => document.getElementById(id);
    const sb = $("hkDot")?.closest(".hk-status-bar");
    if (sb && !$("hkQP")) {
      const qp = document.createElement("span"); qp.id = "hkQP"; qp.className = "hk-qp"; sb.appendChild(qp);
      const hw = document.createElement("div"); hw.className = "hk-hw-bar";
      hw.innerHTML = '<span>🛡️ Perlindungan Anti-Spam Aktif</span><span id="hkFps" class="hk-fps-pill">Siaga • Hemat</span>';
      sb.insertAdjacentElement("afterend", hw);
      const tk = document.createElement("div"); tk.id = "hkTkBox"; tk.className = "hk-ticker-box"; tk.style.display = "none";
      tk.innerHTML = '<div class="hk-ticker-head"><span>🕒 Riwayat Saya (Tap untuk pakai ulang)</span><button type="button" id="hkClrH" class="hk-chip" style="padding:2px 8px;font-size:.66rem;">Bersihkan</button></div><div class="hk-ticker-view" id="hkTkV"><div class="hk-ticker-track" id="hkTkT"></div></div>';
      hw.insertAdjacentElement("afterend", tk);
    }

    const gen = $("generateBtn");
    if (gen && !$("hkHpIn")) {
      const hp = document.createElement("div"); hp.className = "hk-hp";
      hp.innerHTML = '<input id="hkHpIn" type="text" tabindex="-1" autocomplete="off">';
      gen.insertAdjacentElement("beforebegin", hp);
      const pr = document.createElement("div"); pr.className = "hk-plat-row";
      pr.innerHTML = [["tiktok","TikTok FYP"],["reels","IG Reels"],["shorts","YT Shorts"],["shopee","Shopee Video"]]
        .map(([id, n]) => `<button type="button" class="hk-plat-btn${pref.platform === id ? " active" : ""}" data-p="${id}">${n}</button>`).join("");
      gen.insertAdjacentElement("beforebegin", pr);
      pr.onclick = e => {
        const b = e.target.closest("[data-p]"); if (!b) return;
        pr.querySelectorAll(".hk-plat-btn").forEach(x => x.classList.remove("active"));
        b.classList.add("active"); onPlat(b.dataset.p);
      };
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
      vw.addEventListener("pointerenter", () => this._paused = true);
      vw.addEventListener("pointerleave", () => this._paused = false);
      vw.addEventListener("touchstart", () => this._paused = true, { passive: true });
      vw.addEventListener("touchend", () => setTimeout(() => this._paused = false, 1200), { passive: true });
    }
    document.addEventListener("visibilitychange", () => this.syncLoop());
    window.addEventListener("resize", () => { const tr = $("hkTkT"); if (tr && this._hasHist) this._halfW = tr.scrollWidth / 2; });
    return { brain: $("hkBr"), head: $("hkHd"), area: $("hkAr"), favBox: $("hkFv"), favL: $("hkFvL"), favN: $("hkFvN"), favClr: $("hkClrF") };
  },

  refreshQuota(rem, max) {
    const p = document.getElementById("hkQP"); if (!p) return;
    p.textContent = `Sisa Kuota: ${rem}/${max}`;
    p.className = "hk-qp" + (rem === 0 ? " zero" : rem <= 2 ? " low" : "");
  },

  renderHist(list) {
    const b = document.getElementById("hkTkBox"), tr = document.getElementById("hkTkT");
    if (!b || !tr) return;
    this._hasHist = list.length > 0;
    if (!this._hasHist) { b.style.display = "none"; this._halfW = 0; this.syncLoop(); return; }
    b.style.display = "block";
    const row = list.map(h => `<span class="hk-tick-item" data-t="${this.esc(h.topic)}"><b>${h.score}/100</b> ${this.esc(String(h.hook || "").slice(0, 46))}...</span>`).join("");
    tr.innerHTML = row + row;
    this._off = 0;
    // Hitung lebar sekali saja (nol layout thrashing di rAF)
    requestAnimationFrame(() => { this._halfW = tr.scrollWidth / 2; this.syncLoop(); });
  },

  syncLoop() {
    cancelAnimationFrame(this._loopRaf);
    this._loopRaf = null;
    const p = document.getElementById("hkFps");
    if (!this._hasHist || document.hidden) {
      if (p) p.textContent = "Siaga • Hemat";
      return;
    }
    const tr = document.getElementById("hkTkT");
    let f = 0, lf = performance.now(), lt = lf;
    const tick = now => {
      if (!this._hasHist || document.hidden) { this._loopRaf = null; return; }
      f++; const dt = Math.min(48, now - lt); lt = now;
      if (now - lf >= 800) {
        if (p) p.textContent = `${Math.min(120, Math.round((f * 1000) / (now - lf)))} FPS`;
        f = 0; lf = now;
      }
      if (tr && !this._paused && this._halfW > 20) {
        this._off = (this._off + dt * 0.045) % this._halfW;
        tr.style.transform = `translate3d(${-this._off.toFixed(1)}px,0,0)`;
      }
      this._loopRaf = requestAnimationFrame(tick);
    };
    this._loopRaf = requestAnimationFrame(tick);
  }
};
// === AKHIR FILE ===
