window.GS = window.GS || {};
window.GS.ENG = {
  _timer: null, _watch: null, _runId: 0, _tab: "qa", _vIdx: 0,
  presets: {
    tegas: { name: "⚡ Tegas", ms: 240, r1: 1.05, p1: 1.07, sep: ". " },
    dramatis: { name: "🎭 Penasaran", ms: 420, r1: 0.94, p1: 0.97, sep: "... " },
    santai: { name: "☕ Santai", ms: 310, r1: 1.0, p1: 1.02, sep: ", " }
  },

  injectCSS() {
    if (document.getElementById("hkEngCss")) return;
    const s = document.createElement("style");
    s.id = "hkEngCss";
    s.textContent =
      ".hk-beat-wrap{margin-top:8px;padding-top:8px;border-top:1px dashed rgba(255,255,255,.1)}" +
      ".hk-beat-lbl{display:block;font-size:.74rem;font-weight:600;color:#cbd5e1;margin-bottom:6px}" +
      ".hk-beat-row{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}" +
      ".hk-beat-btn{flex:1 1 auto;padding:6px 8px;font-size:.73rem;font-weight:600;border-radius:8px;border:1px solid rgba(255,255,255,.12);background:#1a2338;color:#94a3b8;cursor:pointer}" +
      ".hk-beat-btn.active{background:rgba(34,211,238,.16);border-color:#22d3ee;color:#67e8f9}" +
      ".hk-pin-box{background:#11192c;border:1px solid rgba(168,85,247,.38);border-radius:14px;padding:12px;margin-bottom:12px}" +
      ".hk-pin-head{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px}" +
      ".hk-pin-tabs{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px}" +
      ".hk-pin-tab{padding:5px 10px;font-size:.72rem;font-weight:600;border-radius:999px;border:1px solid rgba(255,255,255,.12);background:#1a2338;color:#94a3b8;cursor:pointer}" +
      ".hk-pin-tab.active{background:rgba(168,85,247,.24);border-color:#c084fc;color:#f3e8ff}" +
      ".hk-pin-ed{width:100%;min-height:56px;resize:vertical;background:#0b1220;color:#f1f5f9;border:1px solid rgba(255,255,255,.1);border-radius:9px;padding:9px;font-size:.84rem;font-family:inherit;margin-bottom:8px}" +
      ".hk-pin-acts{display:flex;gap:6px;flex-wrap:wrap}";
    document.head.appendChild(s);
  },

  mountBeatUI(current, onChange) {
    this.injectCSS();
    const box = document.getElementById("voiceMode")?.closest(".hk-box-sub");
    if (!box || document.getElementById("hkBeatWrap")) return;
    const w = document.createElement("div");
    w.id = "hkBeatWrap";
    w.className = "hk-beat-wrap";
    w.innerHTML = '<span class="hk-beat-lbl">🎙 Jeda Intonasi Audio (Beat Sync)</span><div class="hk-beat-row">' +
      Object.entries(this.presets).map(([k, v]) => `<button type="button" class="hk-beat-btn${current === k ? " active" : ""}" data-b="${k}">${v.name}</button>`).join("") + '</div>';
    box.appendChild(w);
    w.onclick = e => {
      const b = e.target.closest("[data-b]");
      if (!b) return;
      w.querySelectorAll(".hk-beat-btn").forEach(x => x.classList.remove("active"));
      b.classList.add("active");
      onChange(b.dataset.b);
    };
  },

  splitBeats(text) {
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) return [];
    const raw = clean.replace(/([!?—])\s+/g, "$1||").replace(/,\s+/g, ",||")
      .replace(/\s+(tapi|padahal|ternyata|cuma|bukan|justru|sebelum)\s+/gi, "||$1 ")
      .split("||").map(x => x.trim()).filter(Boolean);
    const out = [];
    for (const part of raw) {
      if (out.length && part.split(" ").length < 3 && out[out.length - 1].split(" ").length < 6) out[out.length - 1] += " " + part;
      else out.push(part);
    }
    return out.length ? out : [clean];
  },

  formatStudio(text, mode = "tegas") {
    const p = this.presets[mode] || this.presets.tegas;
    const pts = this.splitBeats(text);
    return pts.length <= 1 ? text : pts.join(p.sep).replace(/([!?])\.\s*/g, "$1... ").replace(/\s+/g, " ").trim();
  },

  stop() {
    this._runId++;
    clearTimeout(this._timer);
    clearTimeout(this._watch);
    if ("speechSynthesis" in window) speechSynthesis.cancel();
  },

  speakRhythm(text, rate, voice, mode, onDone) {
    this.stop();
    const id = this._runId, p = this.presets[mode] || this.presets.tegas, ch = this.splitBeats(text);
    if (!ch.length) return onDone?.();
    const playAt = idx => {
      if (id !== this._runId) return;
      if (idx >= ch.length) return onDone?.();
      let done = false;
      const next = () => {
        if (done || id !== this._runId) return;
        done = true; clearTimeout(this._watch);
        if (idx + 1 >= ch.length) return onDone?.();
        this._timer = setTimeout(() => playAt(idx + 1), p.ms);
      };
      const u = new SpeechSynthesisUtterance(ch[idx]);
      u.lang = "id-ID"; if (voice) u.voice = voice;
      u.rate = Math.max(0.75, Math.min(1.5, idx === 0 ? rate * p.r1 : rate));
      u.pitch = idx === 0 ? p.p1 : 1.0;
      u.onend = next;
      u.onerror = () => { if (!done && id === this._runId) { done = true; clearTimeout(this._watch); onDone?.(); } };
      this._watch = setTimeout(next, Math.max(4500, Math.round((ch[idx].split(" ").length * 1050) / u.rate)));
      speechSynthesis.speak(u);
    };
    playAt(0);
  },

  buildComments(info, plat = "tiktok") {
    let s = String(info?.subject || "topik ini").replace(/\s*\([^)]*\)/g, "").trim();
    if (window.GS.OPT) s = window.GS.OPT.sanitize(s, plat).text;
    const sk = s || "event ini", sl = sk.startsWith("#") ? sk : (sk[0].toLowerCase() + sk.slice(1));
    if (info?.vibe === "event_hype") return {
      qa: [`Siapa paling kuat mendominasi ${sk} nanti? Tulis prediksi di bawah!`, `Bagian mana dari ${sk} yang paling kamu tunggu?`, `Siap nonton langsung atau tim nobar pas ${sk} mulai?`],
      debate: [`Di ${sk} kali ini kamu jagoin langganan juara atau tim kuda hitam?`, `Rate hype kamu buat ${sk} dari 1 sampai 10!`, `Lebih bikin penasaran duel finalnya atau item eksklusif di ${sk}?`],
      part2: [`Simpan postingan ini! Mau bocoran lengkap ${sk} di part 2?`, `Tulis "GAS" kalau mau update jadwal & highlight ${sk} tiap hari!`, `Masih ada info penting lain soal ${sk}—lanjut part 2?`]
    };
    if (info?.vibe === "sensory_vlog") return {
      qa: [`Ada yang suka suasana ${sl} kayak gini juga gak?`, `Momen paling seru dari ${sl} menurutmu di bagian mana?`, `Biasanya kamu paling suka nikmatin ${sl} jam berapa?`],
      debate: [`Tim yang doyan ${sl} rame-rame atau santai sendirian?`, `Menurutmu ${sl} ini worth it dicoba? Kasih rating 1–10!`, `Mending ${sl} sore hari atau malam hari nih?`],
      part2: [`Kalau rame, part 2 bakal spill spot rahasia ${sl}. Lanjut gak?`, `Tulis "LANJUT" kalau mau rekomendasi ${sl} lainnya!`, `Masih ada momen seru lain dari ${sl}. Mau part 2?`]
    };
    return {
      qa: [`Masih mentok soal ${sl}? Tulis kendalanya di bawah!`, `Dari langkah soal ${sl} tadi, poin mana yang baru kamu tahu?`, `Sudah pernah coba cara ini buat ${sl} atau baru mau mulai?`],
      debate: [`Tim langsung praktik soal ${sl} atau masih mikir-mikir dulu?`, `Setuju sama pola ${sl} ini atau punya trik sendiri? Spill di bawah!`, `Faktor paling ngaruh di ${sl} itu konsistensi atau modal?`],
      part2: [`Kalau rame, part 2 bakal bahas trik lanjutan ${sl}. Mau bahas apa dulu?`, `Tulis "LANJUT" kalau mau panduan lengkap ${sl}!`, `Masih ada 1 trik lanjutan soal ${sl}. Mau dilanjut part 2?`]
    };
  },

  renderPinned(brainEl, info, plat) {
    if (!brainEl) return;
    this.injectCSS();
    let box = document.getElementById("hkPinBox");
    if (!box) { box = document.createElement("div"); box.id = "hkPinBox"; box.className = "hk-pin-box"; brainEl.insertAdjacentElement("afterend", box); }
    const bank = this.buildComments(info, plat);
    const tabs = [["qa", "💬 Pancing Q&A"], ["debate", "🔥 Pro-Kontra"], ["part2", "📌 Teaser Part 2"]];
    const paint = () => {
      const pool = bank[this._tab] || bank.qa;
      box.innerHTML =
        '<div class="hk-pin-head"><strong style="font-size:.82rem;color:#e9d5ff;">📌 Pinned Comment</strong><span style="font-size:.69rem;color:#94a3b8;">Sematkan di komentar teratas</span></div>' +
        '<div class="hk-pin-tabs">' + tabs.map(([k, l]) => `<button type="button" class="hk-pin-tab${this._tab === k ? " active" : ""}" data-pt="${k}">${l}</button>`).join("") + '</div>' +
        '<textarea id="hkPinEd" class="hk-pin-ed" aria-label="Edit pinned comment"></textarea>' +
        '<div class="hk-pin-acts"><button type="button" id="hkPinCp" class="hk-btn hk-btn-play">Salin Pinned Comment</button><button type="button" id="hkPinNx" class="hk-btn">↻ Variasi Lain</button></div>';
      const ed = document.getElementById("hkPinEd"); ed.value = pool[this._vIdx % pool.length];
      box.querySelectorAll("[data-pt]").forEach(b => { b.onclick = () => { this._tab = b.dataset.pt; this._vIdx = 0; paint(); }; });
      document.getElementById("hkPinNx").onclick = () => { this._vIdx++; paint(); };
      document.getElementById("hkPinCp").onclick = () => window.GS.UI?.copyText(ed.value.trim(), "📌 Pinned comment disalin!");
    };
    paint();
  }
};
// === AKHIR FILE ===
            
