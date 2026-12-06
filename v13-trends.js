window.GS = window.GS || {};
window.GS.TRD = {
  KEY: "giing_hk_trends_v13",
  API: ["https://", "api-giing", ".vercel.app/api/trends"].join(""),
  TTL: 3 * 3600 * 1000,

  injectCSS() {
    if (document.getElementById("hkV13Css")) return;
    const s = document.createElement("style");
    s.id = "hkV13Css";
    s.textContent =
      // Fix kolom ke-4 "Studio Kami" yang terpotong di layar HP 360px
      ".hk-cmp{table-layout:fixed!important;width:100%!important}" +
      ".hk-cmp th,.hk-cmp td{white-space:normal!important;word-break:break-word;padding:7px 4px!important;font-size:.7rem!important;line-height:1.35}" +
      ".hk-cmp th:first-child,.hk-cmp td:first-child{min-width:0!important;width:36%}" +
      ".hk-trd-head{display:flex;justify-content:space-between;align-items:center;gap:6px;margin:8px 0 5px;font-size:.7rem;color:#94a3b8}" +
      ".hk-trd-live{color:#34d399;font-weight:700}" +
      ".hk-chip-hot{border-color:rgba(251,146,60,.55)!important;background:rgba(251,146,60,.12)!important;color:#fed7aa!important}" +
      ".hk-chip-stay{border-color:rgba(52,211,153,.5)!important;background:rgba(16,185,129,.12)!important;color:#a7f3d0!important}";
    document.head.appendChild(s);
  },

  loadDB() {
    try {
      const d = JSON.parse(localStorage.getItem(this.KEY) || "null");
      if (d && Array.isArray(d.active)) return d;
    } catch {}
    return { lastSync: 0, day: "", active: [], archive: [] };
  },

  saveDB(db) { try { localStorage.setItem(this.KEY, JSON.stringify(db)); } catch {} },

  // Siklus Stay (masih ramai di feed hari ini) vs Ganti (sudah redup → pindah arsip DB)
  mergeDaily(freshItems, dayStr) {
    const db = this.loadDB();
    const prevMap = new Map(db.active.map(x => [x.title.toLowerCase(), x]));
    const nextActive = [];
    const seen = new Set();

    for (const it of freshItems) {
      const k = it.title.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      const old = prevMap.get(k);
      const isNewDay = old && old.lastDay && old.lastDay !== dayStr;
      const days = old ? (isNewDay ? (old.days || 1) + 1 : (old.days || 1)) : 1;
      nextActive.push({
        title: it.title,
        angle: it.angle || it.title,
        heat: it.heat || 75,
        traffic: it.traffic || "Ramai",
        cat: it.cat || "edukasi",
        days,
        state: days > 1 ? `STAY H+${days}` : (it.status || "HOT"),
        lastDay: dayStr
      });
    }

    // Topik lama yang tidak lagi masuk radar hari ini dipindah ke arsip matang (max 30)
    const cooled = db.active.filter(x => !seen.has(x.title.toLowerCase()));
    const archMap = new Map();
    [...cooled, ...(db.archive || [])].forEach(x => {
      const k = x.title.toLowerCase();
      if (!archMap.has(k)) archMap.set(k, x);
    });

    const updated = {
      lastSync: Date.now(),
      day: dayStr,
      active: nextActive.slice(0, 8),
      archive: Array.from(archMap.values()).slice(0, 30)
    };
    this.saveDB(updated);
    return updated;
  },

  paintChips(db) {
    const chips = document.getElementById("quickChips");
    if (!chips || !db?.active?.length) return;

    if (!document.getElementById("hkTrdHead")) {
      const hd = document.createElement("div");
      hd.id = "hkTrdHead";
      hd.className = "hk-trd-head";
      hd.innerHTML =
        '<span><span class="hk-trd-live">● Tren Viral Hari Ini</span> (Stay saat ramai • Ganti saat redup)</span>' +
        '<button type="button" id="hkTrdRef" class="hk-chip" style="padding:1px 7px;font-size:.65rem;min-height:22px;">↻ Cek Tren</button>';
      chips.insertAdjacentElement("beforebegin", hd);
      document.getElementById("hkTrdRef").onclick = () => this.sync(true);
    }

    const evChip = document.getElementById("hkChipCtx");
    chips.innerHTML = "";
    if (evChip) chips.appendChild(evChip);

    db.active.slice(0, 4).forEach(t => {
      const b = document.createElement("button");
      b.type = "button";
      const isStay = t.days > 1;
      b.className = "hk-chip " + (isStay ? "hk-chip-stay" : "hk-chip-hot");
      b.title = `${t.angle} (${t.traffic})`;
      b.textContent = `${isStay ? "📌" : "🔥"} ${t.title.slice(0, 26)}${t.title.length > 26 ? "…" : ""}`;
      b.dataset.t = `Bahas topik viral hari ini: ${t.angle}`;
      chips.appendChild(b);
    });
  },

  async sync(force = false) {
    this.injectCSS();
    const db = this.loadDB();
    if (db.active.length) this.paintChips(db);
    if (!force && db.active.length && (Date.now() - db.lastSync) < this.TTL) return db;

    try {
      const res = await window.GS.NET.fetchT(this.API, { method: "GET" }, 6500);
      const j = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(j.items) && j.items.length) {
        const fresh = this.mergeDaily(j.items, j.updated || new Date().toISOString().slice(0, 10));
        this.paintChips(fresh);
        if (force) window.GS.UI?.toast(`🔥 ${fresh.active.length} Tren viral hari ini diperbarui!`);
        return fresh;
      }
    } catch {}
    return db;
  },

  // Cocokkan input user dengan Database Tren Aktif & Arsip Matang
  matchTopic(raw) {
    const db = this.loadDB();
    const kws = window.GS.KB ? window.GS.KB.kw(raw).filter(w => w.length >= 4) : [];
    if (!kws.length) return null;
    const pool = [...(db.active || []), ...(db.archive || [])];
    for (const item of pool) {
      const hay = (item.title + " " + (item.angle || "")).toLowerCase();
      const hits = kws.filter(k => hay.includes(k)).length;
      if (hits >= 1) return item;
    }
    return null;
  }
};

(() => {
  const GS = window.GS;
  if (GS.CTX && GS.CTX.upgradeInput) {
    const origUp = GS.CTX.upgradeInput;
    GS.CTX.upgradeInput = function() {
      const ta = origUp.apply(this, arguments);
      setTimeout(() => GS.TRD.sync(false), 120);
      return ta;
    };
  }
})();
// === AKHIR FILE ===
  
