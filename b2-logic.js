window.GS = window.GS || {};
window.GS.OPT = {
  rules: [
    [/\b(jual|beli|suntik|tambah)\s*(followers?|likers?|likes?|views?)\b/gi, "naikin interaksi akun", "rawan limit jangkauan"],
    [/\b(klik\s*)?(link\s*di\s*bio|cek\s*bio)\b/gi, "cek info di profil", "arahan keluar platform"],
    [/\b(transfer|chat|hubungi|nomor|no\.?)\s*(wa|whatsapp)\b/gi, "tanya lewat pesan langsung", "kontak eksternal"],
    [/\b(follow\s*balik|follback|f4f|l4l|like\s*dan\s*follow)\b/gi, "simpan biar gak kelewatan", "pancingan spam"],
    [/\b(dijamin\s*100%|pasti\s*sembuh|obat\s*kuat|tanpa\s*efek\s*samping)\b/gi, "hasilnya terasa bertahap", "klaim berlebihan"],
    [/\b(murah\s*banget|paling\s*murah|termurah\s*se-?indonesia)\b/gi, "harganya ramah di kantong", "klaim harga sensitif"],
    [/\b(giveaway|bagi-?bagi\s*(uang|duit|saldo))\b/gi, "apresiasi spesial penonton", "rawan filter spam"],
    [/\b(judi|slot\s*gacor|pinjol|galbay)\b/gi, "jebakan finansial", "kata terlarang platform"],
    [/\b(shopee|tokopedia|lazada)\b/gi, "toko sebelah", "nama platform kompetitor", "tiktok"],
    [/\b(tiktok\s*shop)\b/gi, "keranjang sebelah", "nama platform kompetitor", "shopee"]
  ],
  cliches: [
    [/\bstop\s+pakai\s+cara\s+lama\s+soal\b/gi, "Bukan cara lama, 1 pola"],
    [/\b90\s*persen\s+orang\s+rugi\s+di\b/gi, "Cuma 1 kebiasaan kecil di"],
    [/\bjarang\s+ada\s+yang\s+spill\s+rahasia\b/gi, "Bukan kebetulan, 1 trik"],
    [/\bpadahal\s+efeknya\s+gila\b/gi, "padahal bedanya langsung kerasa"],
    [/\bbikin\s+nagih\s+parah\b/gi, "asli bikin pengen balik lagi"],
    [/\bwajib\s+tonton\s+sampai\s+habis\b/gi, "simak 10 detik ini dulu"],
    [/\b(halo|hai)\s+(guys|semua|teman-?teman)[,!.\s]*/gi, ""],
    [/\b(oke|nah|jadi\s+gini)[,\s]+(kali\s+ini|di\s+video\s+ini)\s+(aku|saya|kita)\s+(mau|akan)\s+(bahas|kasih\s+tahu)\s*/gi, ""]
  ],
  fillers: [[/\b(yang\s+sangat|sangat\s+sekali|banget\s+deh|sebenarnya\s+tuh)\b/gi, ""],[/\b(supaya\s+bisa|agar\s+dapat)\b/gi, "biar"],[/\b(adalah\s+merupakan|merupakan)\b/gi, "itu"],[/\b(cara\s+untuk\s+bisa)\b/gi, "cara"]],
  scan(text, plat = "tiktok") {
    const raw = String(text || ""), hits = [];
    for (const [re, rep, reason, pOnly] of this.rules) {
      if (pOnly && pOnly !== plat) continue;
      re.lastIndex = 0; const m = raw.match(re);
      if (m) hits.push({ bad: m[0], rep, reason });
    }
    return hits;
  },
  sanitize(text, plat = "tiktok") {
    let out = String(text || ""), count = 0;
    for (const [re, rep, , pOnly] of this.rules) {
      if (pOnly && pOnly !== plat) continue;
      re.lastIndex = 0;
      if (re.test(out)) { re.lastIndex = 0; out = out.replace(re, rep); count++; }
    }
    out = out.replace(/\s+/g, " ").trim();
    if (out) out = out[0].toUpperCase() + out.slice(1);
    return { text: out, count };
  },
  smartTrim(str, maxW = 13) {
    const words = str.split(/\s+/).filter(Boolean);
    if (words.length <= maxW) return str;
    const sent = str.match(/^[^.!?]+[.!?]/);
    if (sent) { const sw = sent[0].trim().split(/\s+/).length; if (sw >= 7 && sw <= maxW) return sent[0].trim(); }
    let cut = words.slice(0, maxW).join(" ");
    const pIdx = Math.max(cut.lastIndexOf(","), cut.lastIndexOf("—"));
    if (pIdx > cut.length * 0.6) cut = cut.slice(0, pIdx);
    return cut.replace(/(\s+(di|ke|dari|yang|dan|atau|tapi|padahal|karena|ini|itu|soal|untuk|buat|biar|dengan))+$/i, "").replace(/[,;:\-–—]+$/, "").trim();
  },
  boost(text, rate = 1.1, info = null, plat = "tiktok") {
    const VR = window.GS.VR, before = VR ? VR.predict(text, rate, info, plat).score : 70;
    const hadRisk = this.scan(text, plat).length > 0;
    let t = this.sanitize(text, plat).text;
    for (const [re, rep] of this.cliches) t = t.replace(re, rep);
    for (const [re, rep] of this.fillers) t = t.replace(re, rep);
    t = t.replace(/\s+([,!?.])/g, "$1").replace(/\s+/g, " ").trim();
    const f3 = t.split(/\s+/).slice(0, 3).join(" ").toLowerCase();
    if (VR?.hookOpen && !VR.hookOpen.test(f3) && t) t = (info?.vibe === "sensory_vlog" ? "Jujur, " : "Ternyata 1 trik ") + t[0].toLowerCase() + t.slice(1);
    if (!/\d+/.test(t) && t.split(/\s+/).length <= 11) t = t.replace(/\b(cara|trik|langkah|hal|kesalahan|kebiasaan|pola)\b/i, "1 $1");
    t = this.smartTrim(t, 13);
    if (t && !/[!?]$/.test(t)) t += /\b(kenapa|gimana|apa|pernah)\b/i.test(t) ? "?" : "!";
    if (t) t = t[0].toUpperCase() + t.slice(1);
    const after = VR ? VR.predict(t, rate, info, plat).score : before + 10;
    if (!hadRisk && after < before) return { changed: false, text, before, after: before };
    return { changed: t !== text, text: t, before, after, secured: hadRisk };
  }
};

window.GS.ENG = {
  _timer: null, _watch: null, _runId: 0, _tab: "qa", _vIdx: 0,
  presets: { tegas:{name:"⚡ Tegas",ms:240,r1:1.05,p1:1.07,sep:". "}, dramatis:{name:"🎭 Penasaran",ms:420,r1:0.94,p1:0.97,sep:"... "}, santai:{name:"☕ Santai",ms:310,r1:1.0,p1:1.02,sep:", "} },
  mountBeatUI(cur, onChg) {
    const box = document.getElementById("voiceMode")?.closest(".hk-box-sub");
    if (!box || document.getElementById("hkBeatWrap")) return;
    const w = document.createElement("div"); w.id = "hkBeatWrap"; w.className = "hk-beat-wrap";
    w.innerHTML = '<span class="hk-beat-lbl">🎙 Jeda Intonasi Audio (Beat Sync)</span><div class="hk-beat-row">' +
      Object.entries(this.presets).map(([k, v]) => `<button type="button" class="hk-beat-btn${cur === k ? " active" : ""}" data-b="${k}">${v.name}</button>`).join("") + '</div>';
    box.appendChild(w);
    w.onclick = e => { const b = e.target.closest("[data-b]"); if (!b) return; w.querySelectorAll(".hk-beat-btn").forEach(x => x.classList.remove("active")); b.classList.add("active"); onChg(b.dataset.b); };
  },
  splitBeats(text) {
    const clean = String(text || "").replace(/\s+/g, " ").trim(); if (!clean) return [];
    const raw = clean.replace(/([!?—])\s+/g, "$1||").replace(/,\s+/g, ",||").replace(/\s+(tapi|padahal|ternyata|cuma|bukan|justru|sebelum)\s+/gi, "||$1 ").split("||").map(x => x.trim()).filter(Boolean);
    const out = [];
    for (const part of raw) {
      if (out.length && part.split(" ").length < 3 && out[out.length - 1].split(" ").length < 6) out[out.length - 1] += " " + part;
      else out.push(part);
    }
    return out.length ? out : [clean];
  },
  formatStudio(text, mode = "tegas") {
    const p = this.presets[mode] || this.presets.tegas, pts = this.splitBeats(text);
    return pts.length <= 1 ? text : pts.join(p.sep).replace(/([!?])\.\s*/g, "$1... ").replace(/\s+/g, " ").trim();
  },
  stop() { this._runId++; clearTimeout(this._timer); clearTimeout(this._watch); if ("speechSynthesis" in window) speechSynthesis.cancel(); },
  speakRhythm(text, rate, voice, mode, onDone) {
    this.stop(); const id = this._runId, p = this.presets[mode] || this.presets.tegas, ch = this.splitBeats(text);
    if (!ch.length) return onDone?.();
    const playAt = idx => {
      if (id !== this._runId) return; if (idx >= ch.length) return onDone?.();
      let done = false;
      const next = () => { if (done || id !== this._runId) return; done = true; clearTimeout(this._watch); if (idx + 1 >= ch.length) return onDone?.(); this._timer = setTimeout(() => playAt(idx + 1), p.ms); };
      const u = new SpeechSynthesisUtterance(ch[idx]); u.lang = "id-ID"; if (voice) u.voice = voice;
      u.rate = Math.max(0.75, Math.min(1.5, idx === 0 ? rate * p.r1 : rate)); u.pitch = idx === 0 ? p.p1 : 1.0;
      u.onend = next; u.onerror = () => { if (!done && id === this._runId) { done = true; clearTimeout(this._watch); onDone?.(); } };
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
      qa: [`Menurut kamu siapa yang paling kuat mendominasi ${sk} nanti? Tulis prediksi di bawah!`, `Di antara semua kejutan ${sk}, bagian mana yang paling kamu tunggu?`, `Siap nonton langsung atau tim nobar pas ${sk} mulai? Absen di komentar!`],
      debate: [`Jujur aja, di ${sk} kamu jagoin tim langganan juara atau tim kuda hitam?`, `Rate tingkat hype kamu buat ${sk} dari 1 sampai 10—bakal pecah rekor gak?`, `Lebih bikin penasaran duel finalnya atau item eksklusif di ${sk}? Spill pendapatmu!`],
      part2: [`Simpan postingan ini biar gak lupa jadwal! Mau bocoran lengkap ${sk} di part 2?`, `Tulis "GAS" di komentar kalau mau update jadwal & highlight ${sk} tiap hari!`, `Masih ada info penting lain soal ${sk} yang belum masuk video ini—lanjut part 2?`]
    };
    if (info?.vibe === "sensory_vlog") return {
      qa: [`Ada yang suka suasana ${sl} kayak gini juga gak? Cerita dong di bawah!`, `Menurut kamu momen paling seru dari ${sl} di bagian mana?`, `Kalau lagi pengen ${sl}, biasanya kamu paling suka di jam berapa?`],
      debate: [`Jujur, tim yang doyan ${sl} rame-rame atau lebih suka santai sendirian?`, `Menurut kalian ${sl} kayak gini worth it dicoba atau biasa aja? Rating 1–10!`, `Kalau disuruh milih, mending ${sl} sore hari atau malam hari nih?`],
      part2: [`Kalau komentar rame, part 2 bakal spill spot & detail rahasia ${sl}. Lanjut gak?`, `Simpan dulu biar gak hilang—tulis "LANJUT" kalau mau rekomendasi ${sl} lainnya!`, `Masih ada momen seru lain dari ${sl} yang belum muat di sini. Mau part 2?`]
    };
    return {
      qa: [`Di sini ada yang masih mentok soal ${sl}? Tulis kendalanya di bawah!`, `Dari langkah tadi soal ${sl}, poin nomor berapa yang baru kamu tahu?`, `Sudah pernah coba cara ini buat ${sl} atau baru mau mulai? Jawab di komentar!`],
      debate: [`Kamu tim yang langsung praktik soal ${sl} atau masih mikir-mikir dulu?`, `Setuju sama pola ${sl} ini atau punya trik sendiri yang lebih ngefek? Spill di bawah!`, `Faktor paling ngaruh di ${sl} itu konsistensi atau modal? Tulis pendapatmu!`],
      part2: [`Kalau komentar rame, part 2 bakal bahas trik lanjutan ${sl}. Mau bagian mana dulu?`, `Simpan dulu biar gak hilang—tulis "LANJUT" kalau mau panduan lengkap ${sl}!`, `Masih ada 1 trik lanjutan soal ${sl} yang belum muat. Mau dilanjut part 2?`]
    };
  },
  renderPinned(brainEl, info, plat) {
    if (!brainEl) return;
    let box = document.getElementById("hkPinBox");
    if (!box) { box = document.createElement("div"); box.id = "hkPinBox"; box.className = "hk-pin-box"; brainEl.insertAdjacentElement("afterend", box); }
    const bank = this.buildComments(info, plat), tabs = [["qa","💬 Pancing Q&A"],["debate","🔥 Pro-Kontra"],["part2","📌 Teaser Part 2"]];
    const paint = () => {
      const pool = bank[this._tab] || bank.qa;
      box.innerHTML = '<div class="hk-pin-head"><strong style="font-size:.82rem;color:#e9d5ff;">📌 Pinned Comment (Pancing Watch Time)</strong><span style="font-size:.69rem;color:#94a3b8;">Sematkan di komentar teratas</span></div><div class="hk-pin-tabs">' +
        tabs.map(([k, l]) => `<button type="button" class="hk-pin-tab${this._tab === k ? " active" : ""}" data-pt="${k}">${l}</button>`).join("") +
        '</div><textarea id="hkPinEd" class="hk-pin-ed" aria-label="Edit pinned comment"></textarea><div class="hk-pin-acts"><button type="button" id="hkPinCp" class="hk-btn hk-btn-play">Salin Pinned Comment</button><button type="button" id="hkPinNx" class="hk-btn">↻ Variasi Lain</button></div>';
      const ed = document.getElementById("hkPinEd"); ed.value = pool[this._vIdx % pool.length];
      box.querySelectorAll("[data-pt]").forEach(b => { b.onclick = () => { this._tab = b.dataset.pt; this._vIdx = 0; paint(); }; });
      document.getElementById("hkPinNx").onclick = () => { this._vIdx++; paint(); };
      document.getElementById("hkPinCp").onclick = () => window.GS.UI?.copyText(ed.value.trim(), "📌 Pinned comment disalin!");
    };
    paint();
  }
};

window.GS.VLT = {
  KEY: "giing_hk_vault_v8",
  defaults: [
    { id:"off", name:"Default (Otomatis)", greet:"", cta:"" },
    { id:"game", name:"🎮 Gaming / Esports", greet:"bro", cta:"Tulis prediksi tim atau hero jagoanmu di kolom komentar!" },
    { id:"promo", name:"🛍️ Promo / Review", greet:"kak", cta:"Simpan dulu biar gak ketinggalan promo dan tanya detailnya di komentar!" },
    { id:"tips", name:"💡 Tips / UMKM", greet:"bosku", cta:"Simpan video ini buat bahan praktik dan tulis kendalamu di komentar!" }
  ],
  schedules: { tiktok:{dur:"15–35 dtk",wd:[12,17,19,21],we:[10,14,19,21]}, reels:{dur:"15–30 dtk",wd:[11,16,19,20],we:[10,15,19,21]}, shorts:{dur:"20–45 dtk",wd:[12,16,18,20],we:[9,13,18,20]}, shopee:{dur:"15–25 dtk",wd:[11,13,19,21],we:[10,13,19,21]} },
  loadState() { try { const d = JSON.parse(localStorage.getItem(this.KEY) || "null"); if (d && Array.isArray(d.list)) return d; } catch {} return { activeId:"off", list:this.defaults.map(x => ({ ...x })) }; },
  saveState(st) { try { localStorage.setItem(this.KEY, JSON.stringify(st)); } catch {} },
  activeProfile() { const st = this.loadState(); return st.list.find(x => x.id === st.activeId) || st.list[0]; },
  paintClock(plat = "tiktok") {
    const sp = document.getElementById("hkClkTxt"); if (!sp) return;
    const now = new Date(), h = now.getHours(), off = -now.getTimezoneOffset() / 60, tz = off === 8 ? "WITA" : off === 9 ? "WIT" : "WIB";
    const sc = this.schedules[plat] || this.schedules.tiktok, slots = (now.getDay() === 0 || now.getDay() === 6) ? sc.we : sc.wd;
    const prime = slots.some(s => h >= s && h < s + 1), next = slots.find(s => s > h) ?? slots[0];
    const st = prime ? '<b style="color:#34d399;">🔥 Prime Time Aktif!</b>' : `Prime berikutnya <b>${String(next).padStart(2,"0")}:00 ${tz}</b>`;
    sp.innerHTML = `🕒 ${window.GS.KB?.plats?.[plat]?.name || plat.toUpperCase()}: ${st} • Ideal ${sc.dur}`;
  },
  mount(plat = "tiktok") {
    const anc = document.getElementById("hkTkBox") || document.querySelector(".hk-hw-bar");
    if (!anc || document.getElementById("hkClkBar")) return;
    const bar = document.createElement("div"); bar.id = "hkClkBar"; bar.className = "hk-clk-bar";
    bar.innerHTML = '<span id="hkClkTxt"></span><button type="button" id="hkVltBtn" class="hk-chip" style="padding:3px 9px;font-size:.69rem;border-color:#818cf8;color:#c7d2fe;">🎙 Brand Vault</button>';
    anc.insertAdjacentElement("afterend", bar);
    const pnl = document.createElement("div"); pnl.id = "hkVltPnl"; pnl.className = "hk-vlt-panel";
    bar.insertAdjacentElement("afterend", pnl);
    this.paintClock(plat); this.paintVault();
    document.getElementById("hkVltBtn").onclick = () => pnl.classList.toggle("open");
  },
  paintVault() {
    const pnl = document.getElementById("hkVltPnl"); if (!pnl) return;
    const st = this.loadState(), cur = st.list.find(x => x.id === st.activeId) || st.list[0], UI = window.GS.UI;
    pnl.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><strong style="font-size:.8rem;color:#c7d2fe;">🎙 Brand Voice Vault</strong><span style="font-size:.69rem;color:#94a3b8;">Otomatis masuk ke skrip &amp; CTA</span></div>` +
      `<div class="hk-vlt-row"><select id="hkVltSel">${st.list.map(x => `<option value="${x.id}"${x.id === cur.id ? " selected" : ""}>${UI.esc(x.name)}</option>`).join("")}</select><input id="hkVltGreet" type="text" placeholder="Sapaan (bro, kak, bosku)" value="${UI.esc(cur.greet)}"></div>` +
      `<input id="hkVltCta" type="text" placeholder="CTA andalan akunmu..." value="${UI.esc(cur.cta)}" style="margin-bottom:8px;"><div style="display:flex;gap:6px;"><button type="button" id="hkVltSave" class="hk-btn hk-btn-play">Simpan Profil</button><button type="button" id="hkVltRst" class="hk-btn" style="flex:0 0 auto;">Reset</button></div>`;
    const btn = document.getElementById("hkVltBtn");
    if (btn) btn.textContent = cur.id === "off" ? "🎙 Brand Vault" : `🎙 ${cur.name.slice(0, 14)}`;
    document.getElementById("hkVltSel").onchange = e => { st.activeId = e.target.value; this.saveState(st); this.paintVault(); UI?.toast("Profil Brand Voice diganti!"); };
    document.getElementById("hkVltSave").onclick = () => {
      const idx = st.list.findIndex(x => x.id === st.activeId);
      if (idx > 0) { st.list[idx].greet = document.getElementById("hkVltGreet").value.trim().slice(0, 24); st.list[idx].cta = document.getElementById("hkVltCta").value.trim().slice(0, 140); this.saveState(st); UI?.toast("🎙 Brand Voice tersimpan!"); }
      else UI?.toast("Pilih profil Gaming/Promo/Tips untuk mengedit.");
      pnl.classList.remove("open");
    };
    document.getElementById("hkVltRst").onclick = () => { localStorage.removeItem(this.KEY); this.paintVault(); UI?.toast("Vault dikembalikan ke standar."); };
  },
  applyVoice(res) {
    const prof = this.activeProfile();
    if (!prof || prof.id === "off" || !res?.hooks) return res;
    const tag = prof.name.replace(/^[^\w]+/, "").trim();
    res.hooks.forEach(h => {
      if (!h.script || !prof.cta) return;
      const hasG = prof.greet && new RegExp("\\b" + prof.greet.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i").test(prof.cta);
      const line = prof.greet && !hasG ? `Yuk ${prof.greet}, ${prof.cta[0].toLowerCase() + prof.cta.slice(1)}` : prof.cta;
      if (/\[CTA[^\]]*\]/i.test(h.script)) h.script = h.script.replace(/(\[CTA[^\]]*\]\n)[^\n]+/i, (_, p1) => p1 + line);
      else if (!h.script.includes(prof.cta)) h.script += "\n\n" + line;
    });
    if (res.engine && !res.engine.includes(tag)) res.engine = `${res.engine} • ${tag}`;
    return res;
  }
};

window.GS.REH = {
  active: false,
  mountUI(ta) {
    const panel = ta?.closest(".hk-panel");
    if (!panel || document.getElementById("hkModeTabs")) return;
    const tabs = document.createElement("div"); tabs.id = "hkModeTabs"; tabs.className = "hk-mode-tabs";
    tabs.innerHTML = '<button type="button" class="hk-mtab on" data-m="new">⚡ Buat Hook Baru</button><button type="button" class="hk-mtab re" data-m="re">🩺 Bedah Video Sepi</button>';
    panel.prepend(tabs);
    const sub = document.createElement("div"); sub.id = "hkReSub"; sub.className = "hk-re-sub";
    sub.innerHTML = '<div style="margin-bottom:6px;"><b>Mode Re-Hooker:</b> Tempel kalimat 3 detik pertama dari videomu yang sepi untuk dibedah &amp; dibuat 5 pembuka baru.</div><select id="hkReViews"><option value="200">Mentok di bawah 300 views (Bocor Detik 1)</option><option value="1000">Mentok 300–1.000 views (Retensi Lemah)</option><option value="5000">Mentok 1K–5K views (Kurang Interaksi)</option></select>';
    tabs.insertAdjacentElement("afterend", sub);
    tabs.onclick = e => {
      const b = e.target.closest("[data-m]"); if (!b) return;
      this.active = b.dataset.m === "re";
      tabs.querySelectorAll(".hk-mtab").forEach(x => x.classList.remove("on")); b.classList.add("on"); sub.classList.toggle("on", this.active);
      const lbl = document.querySelector('label[for="topicInput"]'), btn = document.getElementById("generateBtn");
      if (this.active) {
        if (lbl) lbl.innerHTML = '1. Tempel Pembuka Video Lama <small>(3 detik awal yang sepi)</small>';
        ta.placeholder = 'Contoh: "Halo guys kali ini aku mau bahas jual followers murah banget di tiktok..."';
        if (btn && !btn.disabled) btn.textContent = "🩺 Bedah Kebocoran & Buat 5 Re-Hook";
      } else {
        if (lbl) lbl.innerHTML = '1. Topik / Tempel Konteks Lengkap <small id="hkCharCnt">(Support multi-baris &amp; Inggris/ID)</small>';
        ta.placeholder = "Tulis topik singkat ATAU tempel teks/pengumuman lengkap...";
        if (btn && !btn.disabled) btn.textContent = "⚡ Buat 5 Hook & Variasi Caption";
      }
    };
  },
  diagnose(oldText, plat) {
    const { VR, OPT } = window.GS, rate = parseFloat(document.getElementById("rateRange")?.value || "1.1");
    const m = VR.predict(oldText, rate, null, pl
