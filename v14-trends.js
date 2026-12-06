window.GS = window.GS || {};
window.GS.TRD = {
  KEY: "giing_hk_trends_v13",
  API: "https://api-giing.vercel.app/api/trends",
  TTL: 3 * 3600 * 1000,
  _booted: false,
  _lastErr: "",

  injectCSS() {
    if (document.getElementById("hkV13Css")) return;
    const s = document.createElement("style");
    s.id = "hkV13Css";
    s.textContent =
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

  mergeDaily(freshItems, dayStr) {
    const db = this.loadDB();
    const prevMap = new Map(db.active.map(x => [x.title.toLowerCase(), x]));
    const nextActive = [], seen = new Set();
    for (const it of freshItems) {
      const k = String(it.title || "").toLowerCase();
      if (!k || seen.has(k)) continue;
      seen.add(k);
      const old = prevMap.get(k);
      const isNewDay = old && old.lastDay && old.lastDay !== dayStr;
      const days = old ? (isNewDay ? (old.days || 1) + 1 : (old.days || 1)) : 1;
      nextActive.push({
        title: it.title, angle: it.angle || it.title, heat: it.heat || 75,
        traffic: it.traffic || "Ramai", cat: it.cat || "edukasi", days,
        state: days > 1 ? `STAY H+${days}` : (it.status || "HOT"), lastDay: dayStr
      });
    }
    const cooled = db.active.filter(x => !seen.has(x.title.toLowerCase()));
    const archMap = new Map();
    [...cooled, ...(db.archive || [])].forEach(x => {
      const k = x.title.toLowerCase();
      if (!archMap.has(k)) archMap.set(k, x);
    });
    const updated = { lastSync: Date.now(), day: dayStr, active: nextActive.slice(0, 8), archive: Array.from(archMap.values()).slice(0, 30) };
    this.saveDB(updated);
    return updated;
  },

  ensureHeader(statusTxt) {
    const chips = document.getElementById("quickChips");
    if (!chips) return null;
    let hd = document.getElementById("hkTrdHead");
    if (!hd) {
      hd = document.createElement("div");
      hd.id = "hkTrdHead";
      hd.className = "hk-trd-head";
      hd.innerHTML =
        '<span id="hkTrdLbl"><span class="hk-trd-live">● Tren Viral Hari Ini</span> (Memuat…)</span>' +
        '<button type="button" id="hkTrdRef" class="hk-chip" style="padding:1px 8px;font-size:.65rem;min-height:22px;">↻ Cek Tren</button>';
      chips.insertAdjacentElement("beforebegin", hd);
      document.getElementById("hkTrdRef").onclick = () => this.sync(true);
    }
    if (statusTxt && document.getElementById("hkTrdLbl")) document.getElementById("hkTrdLbl").innerHTML = statusTxt;
    return chips;
  },

  paintChips(db) {
    const chips = this.ensureHeader('<span class="hk-trd-live">● Tren Viral Hari Ini</span> (Stay saat ramai • Ganti saat redup)');
    if (!chips || !db?.active?.length) return;
    const evChip = document.getElementById("hkChipCtx");
    chips.innerHTML = "";
    if (evChip) chips.appendChild(evChip);
    db.active.slice(0, 4).forEach(t => {
      const b = document.createElement("button");
      b.type = "button";
      const isStay = t.days > 1;
      b.className = "hk-chip " + (isStay ? "hk-chip-stay" : "hk-chip-hot");
      b.title = `${t.angle} (${t.traffic})`;
      const cap = t.title.charAt(0).toUpperCase() + t.title.slice(1);
      b.textContent = `${isStay ? "📌" : "🔥"} ${cap.slice(0, 26)}${cap.length > 26 ? "…" : ""}`;
      b.dataset.t = `Bahas topik viral hari ini: ${t.angle}`;
      chips.appendChild(b);
    });
  },

  fetchJsonp(baseUrl) {
    return new Promise((resolve, reject) => {
      const cbName = "hkT" + Date.now() + Math.floor(Math.random() * 99);
      const sc = document.createElement("script");
      sc.async = true;
      const clean = () => { clearTimeout(tm); try { delete window[cbName]; } catch {} sc.remove(); };
      const tm = setTimeout(() => { clean(); reject(new Error("JSONP-Timeout")); }, 7500);
      window[cbName] = data => { clean(); if (data?.items?.length) resolve(data); else reject(new Error("JSONP-Kosong")); };
      sc.onerror = () => { clean(); reject(new Error("JSONP-Blokir")); };
      sc.src = `${baseUrl}&cb=${cbName}`;
      (document.head || document.body).appendChild(sc);
    });
  },

  async fetchTrends(force) {
    const d = new Date();
    const q = force ? "r=" + Date.now() : "b=" + `${d.getFullYear()}${d.getMonth() + 1}${d.getDate()}${d.getHours()}`;
    const url = `${this.API}?${q}`;
    let fErr = "";
    try {
      const ctrl = new AbortController();
      const tm = setTimeout(() => ctrl.abort(), 6500);
      try {
        const res = await fetch(url, { method: "GET", mode: "cors", cache: "no-store", signal: ctrl.signal });
        const j = await res.json().catch(() => ({}));
        if (res.ok && j?.items?.length) { this._lastErr = ""; return j; }
        fErr = "HTTP-" + res.status;
      } finally { clearTimeout(tm); }
    } catch (e) {
      fErr = e?.name === "AbortError" ? "Fetch-Timeout" : (e?.message || "Fetch-Err");
    }
    try {
      const j2 = await this.fetchJsonp(url);
      this._lastErr = "";
      return j2;
    } catch (e2) {
      this._lastErr = `F:${fErr} | J:${e2?.message || "Err"}`;
      throw new Error(this._lastErr);
    }
  },

  async sync(force = false) {
    this.injectCSS();
    const db = this.loadDB();
    if (db.active.length) this.paintChips(db);
    else this.ensureHeader('<span class="hk-trd-live">● Tren Viral Hari Ini</span> (Sinkronisasi…)');
    if (!force && db.active.length && (Date.now() - db.lastSync) < this.TTL) return db;
    try {
      const j = await this.fetchTrends(force);
      const fresh = this.mergeDaily(j.items, j.updated || new Date().toISOString().slice(0, 10));
      this.paintChips(fresh);
      if (force) window.GS.UI?.toast(`🔥 ${fresh.active.length} Tren viral hari ini diperbarui!`);
      return fresh;
    } catch (err) {
      const msg = String(err?.message || "Gagal").slice(0, 32);
      if (!db.active.length) this.ensureHeader(`<span style="color:#fcd34d;font-weight:700;">● Tren Viral</span> (${msg})`);
      if (force) window.GS.UI?.toast(`Gagal tren: ${msg}`);
      return db;
    }
  },

  matchTopic(raw) {
    const db = this.loadDB();
    const kws = window.GS.KB ? window.GS.KB.kw(raw).filter(w => w.length >= 4) : [];
    if (!kws.length) return null;
    for (const item of [...(db.active || []), ...(db.archive || [])]) {
      if (kws.some(k => (item.title + " " + (item.angle || "")).toLowerCase().includes(k))) return item;
    }
    return null;
  },

  boot() {
    if (this._booted) return;
    this.injectCSS();
    if (window.GS?.NET && window.GS.NET.API !== "https://api-giing.vercel.app/api/chat") {
      window.GS.NET.API = "https://api-giing.vercel.app/api/chat";
    }
    if (document.getElementById("quickChips")) { this._booted = true; this.sync(false); }
  }
};

(() => {
  const TRD = window.GS.TRD;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(() => TRD.boot(), 150));
  else setTimeout(() => TRD.boot(), 150);
  window.addEventListener("load", () => TRD.boot());
})();
// === AKHIR FILE ===
                                       
