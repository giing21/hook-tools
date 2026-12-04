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
    const s = document.createElement("style"); s.id = "hkEngCss";
    s.textContent = ".hk-beat-wrap{margin-top:8px;padding-top:8px;border-top:1px dashed rgba(255,255,255,.1)}.hk-beat-lbl{display:block;font-size:.74rem;font-weight:600;color:#cbd5e1;margin-bottom:6px}.hk-beat-row{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}.hk-beat-btn{flex:1 1 auto;padding:6px 8px;font-size:.73rem;font-weight:600;border-radius:8px;border:1px solid rgba(255,255,255,.12);background:#1a2338;color:#94a3b8;cursor:pointer}.hk-beat-btn.active{background:rgba(34,211,238,.16);border-color:#22d3ee;color:#67e8f9}.hk-pin-box{background:#11192c;border:1px solid rgba(168,85,247,.38);border-radius:14px;padding:12px;margin-bottom:12px}.hk-pin-head{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px}.hk-pin-tabs{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px}.hk-pin-tab{padding:5px 10px;font-size:.72rem;font-weight:600;border-radius:999px;border:1px solid rgba(255,255,255,.12);background:#1a2338;color:#94a3b8;cursor:pointer}.hk-pin-tab.active{background:rgba(168,85,247,.24);border-color:#c084fc;color:#f3e8ff}.hk-pin-ed{width:100%;min-height:56px;resize:vertical;background:#0b1220;color:#f1f5f9;border:1px solid rgba(255,255,255,.1);border-radius:9px;padding:9px;font-size:.84rem;font-family:inherit;margin-bottom:8px}.hk-pin-acts{display:flex;gap:6px;flex-wrap:wrap}";
    document.head.appendChild(s);
  },

  mountBeatUI(current, onChange) {
    this.injectCSS();
    const audioBox = document.getElementById("voiceMode")?.closest(".hk-box-sub");
    if (!audioBox || document.getElementById("hkBeatWrap")) return;
    const w = document.createElement("div"); w.id = "hkBeatWrap"; w.className = "hk-beat-wrap";
    w.innerHTML = '<span class="hk-beat-lbl">🎙 Jeda Intonasi Audio (Beat Sync)</span><div class="hk-beat-row">' +
      Object.entries(this.presets).map(([k, v]) => `<button type="button" class="hk-beat-btn${current === k ? " active" : ""}" data-b="${k}">${v.name}</button>`).join("") + '</div>';
    audioBox.appendChild(w);
    w.onclick = e => {
      const b = e.target.closest("[data-b]"); if (!b) return;
      w.querySelectorAll(".hk-beat-btn").forEach(x => x.classList.remove("active"));
      b.classList.add("active"); onChange(b.dataset.b);
    };
  },

  splitBeats(text) {
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) return [];
    const raw = clean.replace(/([!?—])\s+/g, "$1||").replace(/,\s+/g, ",||")
      .replace(/\s+(tapi|padahal|ternyata|cuma|bukan|justru|sebelum)\s+/gi, "||$1 ")
      .split("||").map(x => x.trim()).filter(Boolean);
    const chunks = [];
    for (const part of raw) {
      if (chunks.length && part.split(" ").length < 3 && chunks[chunks.length - 1].split(" ").length < 6) {
        chunks[chunks.length - 1] += " " + part;
      } else chunks.push(part);
    }
    return chunks.length ? chunks : [clean];
  },

  formatStudio(text, mode = "tegas") {
    const p = this.presets[mode] || this.presets.tegas;
    const parts = this.splitBeats(text);
    return parts.length <= 1 ? text : parts.join(p.sep).replace(/([!?])\.\s*/g, "$1... ").replace(/\s+/g, " ").trim();
  },

  stop() {
    this._runId++;
    clearTimeout(this._timer);
    clearTimeout(this._watch);
    if ("speechSynthesis" in window) speechSynthesis.cancel();
  },

  speakRhythm(text, rate, voice, mode, onDone) {
    this.stop();
    const id = this._runId;
    const p = this.presets[mode] || this.presets.tegas;
    const chunks = this.splitBeats(text);
    if (!chunks.length) return onDone?.();

    const playAt = idx => {
      if (id !== this._runId) return;
      if (idx >= chunks.length) return onDone?.();
      let settled = false;
      const next = () => {
        if (settled || id !== this._runId) return;
        settled = true; clearTimeout(this._watch);
        if (idx + 1 >= chunks.length) return onDone?.();
        this._timer = setTimeout(() => playAt(idx + 1), p.ms);
      };
      const u = new SpeechSynthesisUtterance(chunks[idx]);
      u.lang = "id-ID"; if (voice) u.voice = voice;
      u.rate = Math.max(0.75, Math.min(1.5, idx === 0 ? rate * p.r1 : rate));
      u.pitch = idx === 0 ? p.p1 : 1.0;
      u.onend = next;
      u.onerror = () => { if (!settled && id === this._runId) { settled = true; clearTimeout(this._watch); onDone?.(); } };
      // Watchdog anti-macet khusus Chrome Android
      const estMs = Math.max(4500, Math.round((chunks[idx].split(" ").length * 1050) / u.rate));
      this._watch = setTimeout(next, estMs);
      speechSynthesis.speak(u);
    };
    playAt(0);
  },

  buildComments(info, plat = "tiktok") {
    let subj = String(info?.subject || "topik ini").trim();
    if (window.GS.OPT) subj = window.GS.OPT.sanitize(subj, plat).text;
    const sLow = subj.charAt(0).toLowerCase() + subj.slice(1);
    const isVlog = info?.vibe === "sensory_vlog";
    return {
      qa: isVlog ? [
        `Ada yang pernah ngerasain suasana ${sLow} kayak gini juga gak? Cerita dong di bawah!`,
        `Menurut kamu momen paling seru dari ${sLow} di bagian mana? Tulis di komentar ya!`,
        `Kalau lagi pengen ${sLow}, biasanya kamu paling suka di jam berapa nih?`
      ] : [
        `Di sini ada yang masih mentok soal ${sLow}? Tulis kendalanya di bawah, nanti dibantu jawab!`,
        `Dari langkah tadi soal ${sLow}, poin nomor berapa yang baru kamu tahu hari ini?`,
        `Kamu sudah pernah coba cara ini buat ${sLow} atau baru mau mulai? Jawab di komentar ya!`
      ],
      debate: isVlog ? [
        `Jujur, tim yang doyan ${sLow} rame-rame atau tim yang lebih suka santai sendirian?`,
        `Menurut kalian ${sLow} kayak gini worth it dicoba atau biasa aja? Kasih rating 1–10!`,
        `Kalau disuruh milih, mending ${sLow} sore hari atau malam hari nih?`
      ] : [
        `Jujur aja, kamu tim yang langsung praktik soal ${sLow} atau tim yang masih mikir-mikir dulu?`,
        `Setuju gak sama pola ${sLow} ini, atau kamu punya trik sendiri yang lebih ngefek? Spill di bawah!`,
        `Menurut kamu faktor paling ngaruh di ${sLow} itu konsistensi atau modal? Tulis pendapatmu!`
      ],
      part2: [
        `Kalau komentar rame, part 2 bakal bahas detail lanjutan ${sLow} yang jarang dibongkar. Mau bahas bagian mana dulu?`,
        `Simpan dulu video ini biar gak hilang—tulis "LANJUT" di bawah kalau mau panduan lengkap ${sLow}!`,
        `Masih ada 1 trik lanjutan soal ${sLow} yang belum muat di video ini. Mau dilanjut part 2 gak?`
      ]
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
        '<div class="hk-pin-head"><strong style="font-size:.82rem;color:#e9d5ff;">📌 Pinned Comment (Pancing Watch Time)</strong><span style="font-size:.69rem;color:#94a3b8;">Sematkan di komentar teratas</span></div>' +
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
