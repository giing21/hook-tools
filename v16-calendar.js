window.GS = window.GS || {};
window.GS.CAL = {
  KEY: "giing_hk_cal_v16",
  _plan: [], _meta: { subj: "", tags: "", k: "" }, _open: true,

  injectCSS() {
    if (document.getElementById("hkCalCss")) return;
    const s = document.createElement("style");
    s.id = "hkCalCss";
    s.textContent =
      ".hk-cal-box{background:#11192c;border:1px solid rgba(34,211,238,.36);border-radius:14px;padding:12px;margin:12px 0}" +
      ".hk-cal-hd{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px}" +
      ".hk-cal-acts{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}" +
      ".hk-cal-list{display:grid;gap:8px}" +
      ".hk-cal-it{background:#0b1220;border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:9px;transition:opacity .15s}" +
      ".hk-cal-it.done{opacity:.62;border-color:rgba(52,211,153,.45)}" +
      ".hk-cal-top{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px}" +
      ".hk-cal-bdg{font-size:.67rem;font-weight:700;padding:2px 7px;border-radius:999px;background:rgba(34,211,238,.14);color:#67e8f9}" +
      ".hk-cal-mt{font-size:.67rem;color:#94a3b8}" +
      ".hk-cal-hk{font-size:.82rem;font-weight:700;color:#f1f5f9;line-height:1.4;margin:4px 0}" +
      ".hk-cal-vs{font-size:.71rem;color:#cbd5e1;line-height:1.38;margin-bottom:7px}" +
      ".hk-cal-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}" +
      ".hk-cal-bt{padding:4px 8px;font-size:.69rem;font-weight:600;border-radius:8px;border:1px solid rgba(255,255,255,.14);background:#17223a;color:#e2e8f0;cursor:pointer}" +
      ".hk-cal-chk{display:inline-flex;align-items:center;gap:4px;font-size:.69rem;color:#a7f3d0;cursor:pointer;margin-left:auto}";
    document.head.appendChild(s);
  },

  fmtDate(off) {
    const d = new Date(Date.now() + off * 864e5);
    const h = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"][d.getDay()];
    const b = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agt", "Sep", "Okt", "Nov", "Des"][d.getMonth()];
    return `${h}, ${d.getDate()} ${b}`;
  },

  pickSubject(raw, res, info, clean) {
    const engRe = /\b(wanna|know|details|that|made|catch|lesson|breaks|down|they|did|the|with|into|check\s+out|how\s+they)\b/i;
    const cand = clean(String(info?.subject || "").replace(/\s*\([^)]*\)/g, "").trim());
    if (cand && cand.length >= 3 && cand.length <= 36 && !engRe.test(cand)) return cand;

    const tags = Array.isArray(res?.hashtags) ? res.hashtags.map(t => String(t || "").replace(/^#/, "")).filter(t => t.length >= 3 && !/^(fyp|viral|20\d\d|esportslife|gamingtips)$/i.test(t)) : [];
    const caps = String(raw || "").match(/\b(Coach\s+[A-Z][a-z]+|[A-Z]{2,6}|Honor of Kings|Mobile Legends|Samsung\s+\w+)\b/g) || [];
    const ents = Array.from(new Set([...caps, ...tags.slice(0, 2)])).slice(0, 2);
    if (ents.length) return ents.join(" • ").slice(0, 38);

    const sum = String(res?.intent_summary || "")
      .replace(/^(fokus|tujuan|mendorong\s+engagement\s+melalui|membahas|diskusi)\s*:?\s*/i, "")
      .split(/[.,;]/)[0].trim();
    if (sum && !engRe.test(sum)) return sum.split(/\s+/).slice(0, 5).join(" ").slice(0, 38);
    return "topik utama ini";
  },

  loadDone(k) {
    try {
      const d = JSON.parse(localStorage.getItem(this.KEY) || "null");
      return d && d.k === k && Array.isArray(d.done) ? d.done : [];
    } catch { return []; }
  },

  saveDone(k, arr) {
    try { localStorage.setItem(this.KEY, JSON.stringify({ k, done: arr })); } catch {}
  },

  buildPlan(res, hooks) {
    const GS = window.GS;
    const raw = document.querySelector(".hk-panel textarea")?.value?.trim() || res?.intent_summary || hooks?.[0]?.text || "Topik Konten";
    const plat = GS._plat || document.querySelector("[data-plat].active")?.dataset?.plat || "tiktok";
    const info = GS.KB?.analyze ? GS.KB.analyze(raw, "umum", plat) : { subject: "", vibe: "solusi" };
    const goal = GS.INT?.absorb ? GS.INT.absorb(raw, plat) : { id: "edukasi_otoritas" };
    const clean = txt => (GS.OPT?.sanitize ? GS.OPT.sanitize(txt, plat).text : txt);

    const subj = this.pickSubject(raw, res, info, clean);
    const sl = /^[A-Z]{2,}|^#/.test(subj) ? subj : subj[0].toLowerCase() + subj.slice(1);
    const tags = Array.isArray(res?.hashtags) ? res.hashtags.slice(0, 6).join(" ") : "";

    const hAt = i => document.getElementById("ed-" + i)?.value?.trim() || hooks?.[i]?.text || hooks?.[0]?.text || `Hal penting soal ${sl} yang jarang disadari.`;
    const sAt = i => String(hooks?.[i]?.script || "").trim();
    const vAt = i => String(hooks?.[i]?.visual || "Close-up 2 detik awal + teks besar di tengah layar.").trim();

    const isEv = info?.vibe === "event_hype" || /\b(hok|esports?|ttg|grand\s*final|coach)\b/i.test(raw);
    const isVg = info?.vibe === "sensory_vlog";
    const h6 = clean(isEv
      ? `Banyak yang tanya detail ${subj} di komentar—ini jawaban cepat yang wajib tahu!`
      : isVg
      ? `Banyak yang penasaran detail ${sl} kemarin, ini versi dekatnya!`
      : `Jawab pertanyaan terbanyak soal ${sl}: ternyata langkah ini yang paling sering terlewat!`);
    const s6 = `[HOOK]\n${h6}\n\n[ISI]\n1. Balas komentar teratas dari video H1–H5.\n2. Tunjukkan bukti atau detail tambahan langsung di layar.\n\n[CTA]\nMasih ada pertanyaan soal ${sl}? Tulis di kolom komentar!`;

    const cta7 = goal.id === "jual_konversi" ? "Cek keranjang atau link sekarang sebelum promonya selesai!"
      : goal.id === "viral_debat" ? "Menurutmu poin mana paling tepat? Tulis pendapatmu di bawah!"
      : "Simpan video ini biar gampang dibuka lagi kapan saja!";
    const h7 = clean(isEv
      ? `Rekap lengkap ${subj}: 3 poin penting dan jadwal yang jangan sampai terlewat!`
      : isVg
      ? `Kalau harus pilih 1 momen terbaik dari ${sl}, ini rangkuman lengkapnya!`
      : `Rangkuman 3 poin paling ngaruh soal ${sl}—simpan video ini sebelum lupa!`);
    const s7 = `[HOOK]\n${h7}\n\n[REKAP 3 POIN]\n1. Inti pembuka dari H1–H2.\n2. Praktik tercepat dari H3–H4.\n3. Evaluasi hasil dari H5–H6.\n\n[CTA]\n${cta7}`;

    const rows = [
      ["FYP Magnet", "19:00 WIB", "15–25 dtk", hAt(0), vAt(0), sAt(0)],
      ["Bongkar Mitos", "12:00 WIB", "20–30 dtk", hAt(1), vAt(1), sAt(1)],
      ["Bukti / Demo", "19:30 WIB", "20–35 dtk", hAt(2), vAt(2), sAt(2)],
      ["Pancing Debat", "20:00 WIB", "15–25 dtk", hAt(3), vAt(3), sAt(3)],
      ["Sudut Rahasia", "18:30 WIB", "20–30 dtk", hAt(4), vAt(4), sAt(4)],
      ["Reply Q&A", "19:00 WIB", "20–35 dtk", h6, "Stiker balas komentar penonton + B-roll cepat.", s6],
      ["Rekap & CTA", "11:30 WIB", "25–40 dtk", h7, "Teks 3 poin bernomor + penutup tegas.", s7]
    ];

    this._meta = { subj, tags, k: subj.toLowerCase().slice(0, 32) };
    this._plan = rows.map((r, i) => ({
      day: i + 1, date: this.fmtDate(i), role: r[0], time: r[1], dur: r[2], hook: r[3], vis: r[4], script: r[5]
    }));
    return this._plan;
  },

  openPrompter(d) {
    const P = window.GS.PRM;
    if (!P) return window.GS.UI?.copyText(`${d.hook}\n\n${d.script}`, `📋 Skrip H${d.day} disalin!`);
    P.ensureModal();
    const rEl = document.getElementById("rateRange");
    P._spd = rEl ? parseFloat(rEl.value || "1.1") : 1.1;
    const txt = document.getElementById("hkPrmTxt");
    txt.innerHTML = "";
    const sp = document.createElement("span");
    sp.className = "hk-prm-hook";
    sp.textContent = `🎯 H${d.day} (${d.role}):\n${d.hook}`;
    txt.appendChild(sp);
    if (d.script) {
      const bd = document.createElement("div");
      bd.textContent = d.script;
      txt.appendChild(bd);
    }
    P.setFont(P._fs);
    P.reset();
    document.getElementById("hkPrmOv").classList.add("on");
  },

  copyAll() {
    const out = [
      `=== KALENDER KONTEN 7 HARI: ${this._meta.subj.toUpperCase()} ===`,
      ...this._plan.map(d => `📅 H${d.day} (${d.date} • ${d.time}) — ${d.role} [${d.dur}]\nHook: ${d.hook}\nVisual: ${d.vis}`),
      this._meta.tags ? `Hashtag: ${this._meta.tags}` : ""
    ].filter(Boolean).join("\n\n");
    window.GS.UI?.copyText(out, "📅 Kalender 7 hari disalin!");
  },

  exportCSV() {
    const q = v => '"' + String(v || "").replace(/"/g, '""') + '"';
    const rows = [["Hari", "Tanggal", "Jam WIB", "Strategi", "Durasi", "Hook 3 Detik", "Visual", "Skrip", "Hashtag"]];
    this._plan.forEach(d => rows.push(["H" + d.day, d.date, d.time, d.role, d.dur, d.hook, d.vis, d.script, this._meta.tags]));
    const url = URL.createObjectURL(new Blob(["\uFEFF" + rows.map(r => r.map(q).join(",")).join("\n")], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = "kalender-konten-7hari.csv";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    window.GS.UI?.toast("📊 CSV Kalender 7 Hari diunduh!");
  },

  render(res, hooks) {
    this.injectCSS();
    this.buildPlan(res, hooks);
    const wrap = document.getElementById("ed-0")?.closest(".hk-card")?.parentElement;
    const anchor = (wrap && wrap !== document.body) ? wrap : document.getElementById("hkPinBox");
    if (!anchor) return;
    let box = document.getElementById("hkCalBox");
    if (!box) {
      box = document.createElement("div");
      box.id = "hkCalBox";
      box.className = "hk-cal-box";
      anchor.insertAdjacentElement("afterend", box);
    }

    const done = new Set(this.loadDone(this._meta.k));
    box.innerHTML = "";

    const hd = document.createElement("div");
    hd.className = "hk-cal-hd";
    const ttl = document.createElement("strong");
    ttl.style.cssText = "font-size:.84rem;color:#67e8f9;";
    ttl.textContent = "📅 Kalender Konten 7 Hari";
    const prog = document.createElement("span");
    prog.style.cssText = "font-size:.7rem;color:#a7f3d0;font-weight:700;";
    const setProg = () => { prog.textContent = `${done.size}/7 Selesai`; };
    setProg();
    hd.append(ttl, prog);

    const acts = document.createElement("div");
    acts.className = "hk-cal-acts";
    const mkBtn = (cls, txt, fn) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = cls; b.textContent = txt; b.onclick = fn;
      return b;
    };
    const bTog = mkBtn("hk-btn", this._open ? "▾ Lipat" : "▸ Buka 7 Hari", () => {
      this._open = !this._open;
      list.style.display = this._open ? "grid" : "none";
      bTog.textContent = this._open ? "▾ Lipat" : "▸ Buka 7 Hari";
    });
    acts.append(
      mkBtn("hk-btn hk-btn-play", "📋 Salin 7 Hari", () => this.copyAll()),
      mkBtn("hk-btn", "📊 Unduh CSV", () => this.exportCSV()),
      bTog
    );

    const list = document.createElement("div");
    list.className = "hk-cal-list";
    list.style.display = this._open ? "grid" : "none";

    this._plan.forEach(d => {
      const it = document.createElement("div");
      it.className = "hk-cal-it" + (done.has(d.day) ? " done" : "");

      const top = document.createElement("div");
      top.className = "hk-cal-top";
      const bdg = document.createElement("span");
      bdg.className = "hk-cal-bdg";
      bdg.textContent = `H${d.day} • ${d.role}`;
      const mt = document.createElement("span");
      mt.className = "hk-cal-mt";
      mt.textContent = `${d.date} • ${d.time} • ${d.dur}`;
      top.append(bdg, mt);

      const hk = document.createElement("div");
      hk.className = "hk-cal-hk";
      hk.textContent = d.hook;

      const vs = document.createElement("div");
      vs.className = "hk-cal-vs";
      vs.textContent = `🎥 ${d.vis}`;

      const row = document.createElement("div");
      row.className = "hk-cal-row";
      const lbl = document.createElement("label");
      lbl.className = "hk-cal-chk";
      const cb = document.createElement("input");
      cb.type = "checkbox"; cb.checked = done.has(d.day);
      cb.onchange = () => {
        if (cb.checked) done.add(d.day); else done.delete(d.day);
        it.classList.toggle("done", cb.checked);
        this.saveDone(this._meta.k, Array.from(done));
        setProg();
      };
      lbl.append(cb, document.createTextNode("Sudah rekam"));

      row.append(
        mkBtn("hk-cal-bt", "🎬 Prompter", () => this.openPrompter(d)),
        mkBtn("hk-cal-bt", "📋 Salin", () => window.GS.UI?.copyText(`H${d.day} (${d.date} ${d.time}) — ${d.role}\n\n[HOOK]\n${d.hook}\n\n[VISUAL]\n${d.vis}\n\n${d.script}`, `📋 Skrip H${d.day} disalin!`)),
        lbl
      );

      it.append(top, hk, vs, row);
      list.appendChild(it);
    });

    box.append(hd, acts, list);
  }
};

(() => {
  const GS = window.GS;
  if (GS.RN && GS.RN.renderAll) {
    const orig = GS.RN.renderAll;
    GS.RN.renderAll = function(res, ui, hooks) {
      const r = orig.apply(this, arguments);
      try { GS.CAL.render(res, hooks); } catch {}
      return r;
    };
  }
})();
// === AKHIR FILE ===
