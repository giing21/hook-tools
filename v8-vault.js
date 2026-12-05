window.GS = window.GS || {};
window.GS.VLT = {
  KEY: "giing_hk_vault_v8",
  defaults: [
    { id: "off", name: "Default (Otomatis)", greet: "", cta: "" },
    { id: "game", name: "🎮 Gaming / Esports", greet: "bro", cta: "Tulis prediksi tim atau hero jagoanmu di kolom komentar!" },
    { id: "promo", name: "🛍️ Promo / Review", greet: "kak", cta: "Simpan dulu biar gak ketinggalan promo dan tanya detailnya di komentar!" },
    { id: "tips", name: "💡 Tips / UMKM", greet: "bosku", cta: "Simpan video ini buat bahan praktik dan tulis kendalamu di komentar!" }
  ],

  schedules: {
    tiktok: { dur: "15–35 dtk", wd: [12, 17, 19, 21], we: [10, 14, 19, 21] },
    reels:  { dur: "15–30 dtk", wd: [11, 16, 19, 20], we: [10, 15, 19, 21] },
    shorts: { dur: "20–45 dtk", wd: [12, 16, 18, 20], we: [9, 13, 18, 20] },
    shopee: { dur: "15–25 dtk", wd: [11, 13, 19, 21], we: [10, 13, 19, 21] }
  },

  injectCSS() {
    if (document.getElementById("hkVltCss")) return;
    const s = document.createElement("style");
    s.id = "hkVltCss";
    s.textContent = [
      ".hk-clk-bar{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;padding:7px 11px;margin-bottom:10px;border-radius:10px;background:#0e1729;border:1px solid rgba(99,102,241,.3);font-size:.71rem;color:#cbd5e1}",
      ".hk-clk-bar b{color:#67e8f9}.hk-vlt-panel{display:none;background:#111a2e;border:1px solid rgba(34,211,238,.35);border-radius:12px;padding:11px;margin-bottom:11px}",
      ".hk-vlt-panel.open{display:block}",
      ".hk-vlt-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px}",
      "@media(max-width:560px){.hk-vlt-row{grid-template-columns:1fr}}"
    ].join("");
    document.head.appendChild(s);
  },

  loadState() {
    try {
      const d = JSON.parse(localStorage.getItem(this.KEY) || "null");
      if (d && Array.isArray(d.list)) return d;
    } catch {}
    return { activeId: "off", list: this.defaults.map(x => ({ ...x })) };
  },

  saveState(st) { try { localStorage.setItem(this.KEY, JSON.stringify(st)); } catch {} },

  activeProfile() {
    const st = this.loadState();
    return st.list.find(x => x.id === st.activeId) || st.list[0];
  },

  getClockInfo(plat = "tiktok") {
    const now = new Date();
    const h = now.getHours();
    const off = -now.getTimezoneOffset() / 60;
    const tz = off === 8 ? "WITA" : off === 9 ? "WIT" : "WIB";
    const isWe = now.getDay() === 0 || now.getDay() === 6;
    const sc = this.schedules[plat] || this.schedules.tiktok;
    const slots = isWe ? sc.we : sc.wd;
    const inPrime = slots.some(s => h >= s && h < s + 1);
    const next = slots.find(s => s > h) ?? slots[0];
    const fmt = n => String(n).padStart(2, "0") + ":00";
    const status = inPrime
      ? `<b style="color:#34d399;">🔥 Prime Time Aktif!</b>`
      : `Prime berikutnya <b>${fmt(next)} ${tz}</b>`;
    return { status, dur: sc.dur, tz, slots: slots.map(fmt).join(" • ") };
  },

  paintClock(plat = "tiktok") {
    const sp = document.getElementById("hkClkTxt");
    if (!sp) return;
    const c = this.getClockInfo(plat);
    const pName = window.GS.KB?.plats?.[plat]?.name || plat.toUpperCase();
    sp.innerHTML = `🕒 ${pName}: ${c.status} • Ideal ${c.dur}`;
  },

  mount(plat = "tiktok") {
    this.injectCSS();
    const anchor = document.getElementById("hkTkBox") || document.querySelector(".hk-hw-bar");
    if (!anchor || document.getElementById("hkClkBar")) return;

    const bar = document.createElement("div");
    bar.id = "hkClkBar";
    bar.className = "hk-clk-bar";
    bar.innerHTML =
      `<span id="hkClkTxt"></span>` +
      `<button type="button" id="hkVltBtn" class="hk-chip" style="padding:3px 9px;font-size:.69rem;border-color:#818cf8;color:#c7d2fe;">🎙 Brand Vault</button>`;
    anchor.insertAdjacentElement("afterend", bar);

    const pnl = document.createElement("div");
    pnl.id = "hkVltPnl";
    pnl.className = "hk-vlt-panel";
    bar.insertAdjacentElement("afterend", pnl);

    this.paintClock(plat);
    this.paintVault();
    document.getElementById("hkVltBtn").onclick = () => pnl.classList.toggle("open");
  },

  paintVault() {
    const pnl = document.getElementById("hkVltPnl");
    if (!pnl) return;
    const st = this.loadState();
    const cur = st.list.find(x => x.id === st.activeId) || st.list[0];
    const UI = window.GS.UI;

    pnl.innerHTML =
      `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">` +
      `<strong style="font-size:.8rem;color:#c7d2fe;">🎙 Brand Voice Vault (Profil Kreator)</strong>` +
      `<span style="font-size:.69rem;color:#94a3b8;">Otomatis masuk ke skrip &amp; CTA</span></div>` +
      `<div class="hk-vlt-row">` +
      `<select id="hkVltSel">${st.list.map(x => `<option value="${x.id}"${x.id === cur.id ? " selected" : ""}>${UI.esc(x.name)}</option>`).join("")}</select>` +
      `<input id="hkVltGreet" type="text" placeholder="Sapaan (misal: bro, kak, bosku)" value="${UI.esc(cur.greet)}"></div>` +
      `<input id="hkVltCta" type="text" placeholder="CTA andalan akunmu..." value="${UI.esc(cur.cta)}" style="margin-bottom:8px;">` +
      `<div style="display:flex;gap:6px;"><button type="button" id="hkVltSave" class="hk-btn hk-btn-play">Simpan Profil Aktif</button>` +
      `<button type="button" id="hkVltRst" class="hk-btn" style="flex:0 0 auto;">Reset</button></div>`;

    const btn = document.getElementById("hkVltBtn");
    if (btn) btn.textContent = cur.id === "off" ? "🎙 Brand Vault" : `🎙 ${cur.name.slice(0, 14)}`;

    document.getElementById("hkVltSel").onchange = e => {
      st.activeId = e.target.value;
      this.saveState(st);
      this.paintVault();
      UI?.toast("Profil Brand Voice diganti!");
    };
    document.getElementById("hkVltSave").onclick = () => {
      const idx = st.list.findIndex(x => x.id === st.activeId);
      if (idx > 0) {
        st.list[idx].greet = document.getElementById("hkVltGreet").value.trim().slice(0, 24);
        st.list[idx].cta = document.getElementById("hkVltCta").value.trim().slice(0, 140);
        this.saveState(st);
        UI?.toast("🎙 Brand Voice tersimpan!");
      } else {
        UI?.toast("Pilih profil Gaming/Promo/Tips untuk mengedit.");
      }
      pnl.classList.remove("open");
    };
    document.getElementById("hkVltRst").onclick = () => {
      localStorage.removeItem(this.KEY);
      this.paintVault();
      UI?.toast("Vault dikembalikan ke standar.");
    };
  },

  applyVoice(res) {
    const prof = this.activeProfile();
    if (!prof || prof.id === "off" || !res?.hooks) return res;
    res.hooks.forEach(h => {
      if (!h.script || !prof.cta) return;
      if (/\[CTA[^\]]*\]/i.test(h.script)) {
        h.script = h.script.replace(/(\[CTA[^\]]*\]\n)[^\n]+/i, "$1" + prof.cta);
      } else if (!h.script.includes(prof.cta)) {
        h.script += "\n\n" + prof.cta;
      }
    });
    res.engine = `${res.engine} • ${prof.name.replace(/^[^\w]+/, "").trim()}`;
    return res;
  }
};

(() => {
  const GS = window.GS;
  if (GS.UI && GS.UI.boot) {
    const origBoot = GS.UI.boot;
    GS.UI.boot = function(pref, onPlat, onHist) {
      const wrapPlat = p => { onPlat(p); GS.VLT.paintClock(p); };
      const res = origBoot.call(this, pref, wrapPlat, onHist);
      GS.VLT.mount(pref?.platform || "tiktok");
      return res;
    };
  }
  if (GS.NET && GS.NET.generate) {
    const origGen = GS.NET.generate.bind(GS.NET);
    GS.NET.generate = async function() {
      const res = await origGen.apply(this, arguments);
      return res && !res.blocked ? GS.VLT.applyVoice(res) : res;
    };
  }
})();
// === AKHIR FILE ===
                                                                                
