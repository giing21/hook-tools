window.GS = window.GS || {};
window.GS.VAB = {
  KEY: "giing_hk_favs_v17",
  _hooks: [], _plat: "tiktok",

  injectCSS() {
    if (document.getElementById("hkVabCss")) return;
    const s = document.createElement("style");
    s.id = "hkVabCss";
    s.textContent =
      ".hk-fav-on{background:rgba(245,158,11,.22)!important;border-color:#f59e0b!important;color:#fde68a!important}" +
      "#hkFavTopBtn{padding:5px 11px;border-radius:999px;border:1px solid rgba(245,158,11,.45);background:rgba(245,158,11,.12);color:#fde68a;font-size:.72rem;font-weight:700;cursor:pointer;margin-left:6px}" +
      "#hkFavOv{position:fixed;inset:0;z-index:99998;background:rgba(5,9,20,.88);display:none;align-items:center;justify-content:center;padding:12px}" +
      "#hkFavOv.on{display:flex}" +
      ".hk-fav-dlg{width:100%;max-width:480px;max-height:85vh;display:flex;flex-direction:column;background:#0d1528;border:1px solid rgba(245,158,11,.45);border-radius:16px;padding:12px;color:#f1f5f9}" +
      ".hk-fav-ls{flex:1;overflow-y:auto;display:grid;gap:7px;margin:8px 0}" +
      ".hk-fav-it{background:#081020;border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:8px;font-size:.78rem}" +
      ".hk-ab-box{background:#11192c;border:1px solid rgba(245,158,11,.38);border-radius:14px;padding:12px;margin:12px 0}" +
      ".hk-ab-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}" +
      ".hk-ab-col{background:#0b1220;border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:8px;min-width:0}" +
      ".hk-ab-col.win{border-color:#34d399;box-shadow:0 0 0 1px rgba(52,211,153,.28)}" +
      ".hk-ab-sel,.hk-ab-ta{width:100%;box-sizing:border-box;background:#131d33;color:#f1f5f9;border:1px solid rgba(255,255,255,.12);border-radius:8px;padding:6px;font-size:.74rem;font-family:inherit}" +
      ".hk-ab-ta{min-height:66px;resize:vertical;margin-top:6px}" +
      ".hk-ab-stat{font-size:.69rem;color:#cbd5e1;line-height:1.45;margin-top:6px}" +
      ".hk-ab-win{background:rgba(16,185,129,.14);border:1px solid rgba(52,211,153,.4);border-radius:10px;padding:8px;font-size:.75rem;color:#a7f3d0;margin-top:6px}";
    document.head.appendChild(s);
  },

  load() {
    try { const a = JSON.parse(localStorage.getItem(this.KEY) || "[]"); return Array.isArray(a) ? a : []; }
    catch { return []; }
  },

  save(arr) { try { localStorage.setItem(this.KEY, JSON.stringify(arr.slice(0, 50))); } catch {} },

  has(txt) {
    const k = String(txt || "").trim().toLowerCase();
    return Boolean(k && this.load().some(x => x.text.toLowerCase() === k));
  },

  updateTopCount() {
    const b = document.getElementById("hkFavTopBtn");
    if (b) b.textContent = `⭐ Favorit (${this.load().length})`;
  },

  toggleFav(txt, btn) {
    const clean = String(txt || "").replace(/\s+/g, " ").trim();
    if (!clean) return;
    let list = this.load();
    const idx = list.findIndex(x => x.text.toLowerCase() === clean.toLowerCase());
    if (idx > -1) {
      list.splice(idx, 1);
      this.save(list);
      if (btn) { btn.textContent = "☆ Simpan"; btn.classList.remove("hk-fav-on"); }
      window.GS.UI?.toast("Dihapus dari Brankas Favorit.");
    } else {
      const ev = this.evalHook(clean, this._plat);
      list.unshift({ id: Date.now(), text: clean, plat: this._plat, score: ev.score, ts: new Date().toLocaleDateString("id-ID") });
      this.save(list);
      if (btn) { btn.textContent = "⭐ Tersimpan"; btn.classList.add("hk-fav-on"); }
      window.GS.UI?.toast("⭐ Disimpan ke Brankas Favorit!");
    }
    this.updateTopCount();
  },

  mountTopBtn() {
    this.injectCSS();
    if (document.getElementById("hkFavTopBtn")) return this.updateTopCount();
    const host = document.getElementById("hkVltBtn")?.parentElement || document.getElementById("hkClkBar") || document.querySelector(".hk-status-bar");
    if (!host) return;
    const b = document.createElement("button");
    b.type = "button"; b.id = "hkFavTopBtn";
    b.textContent = `⭐ Favorit (${this.load().length})`;
    b.onclick = () => this.openVault();
    host.appendChild(b);
  },

  openVault() {
    this.injectCSS();
    let ov = document.getElementById("hkFavOv");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "hkFavOv";
      ov.setAttribute("role", "dialog");
      ov.setAttribute("aria-modal", "true");
      ov.innerHTML =
        '<div class="hk-fav-dlg">' +
        '  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">' +
        '    <strong style="font-size:.86rem;color:#fde68a;">⭐ Brankas Hook Favorit</strong>' +
        '    <button type="button" id="hkFavCls" class="hk-btn" style="padding:4px 9px;">✕</button>' +
        '  </div>' +
        '  <input type="search" id="hkFavQ" class="hk-ab-sel" placeholder="Cari hook tersimpan..." aria-label="Cari favorit">' +
        '  <div id="hkFavLs" class="hk-fav-ls"></div>' +
        '  <div style="display:flex;gap:6px;flex-wrap:wrap;">' +
        '    <button type="button" id="hkFavCpAll" class="hk-btn hk-btn-play">📋 Salin Semua</button>' +
        '    <button type="button" id="hkFavTxt" class="hk-btn">📄 Unduh .TXT</button>' +
        '  </div>' +
        '</div>';
      document.body.appendChild(ov);
      document.getElementById("hkFavCls").onclick = () => ov.classList.remove("on");
      ov.onclick = e => { if (e.target === ov) ov.classList.remove("on"); };
      document.getElementById("hkFavQ").oninput = () => this.paintVault();
      document.getElementById("hkFavCpAll").onclick = () => {
        const a = this.load();
        if (!a.length) return window.GS.UI?.toast("Brankas masih kosong.");
        window.GS.UI?.copyText(a.map((x, i) => `${i + 1}. [${x.score}/99] ${x.text}`).join("\n\n"), "📋 Semua favorit disalin!");
      };
      document.getElementById("hkFavTxt").onclick = () => {
        const a = this.load();
        if (!a.length) return window.GS.UI?.toast("Brankas masih kosong.");
        const txt = "=== BRANKAS HOOK FAVORIT ===\n\n" + a.map((x, i) => `${i + 1}. (${x.ts} • Skor ${x.score}) ${x.text}`).join("\n\n");
        const u = URL.createObjectURL(new Blob([txt], { type: "text/plain;charset=utf-8" }));
        const l = document.createElement("a"); l.href = u; l.download = "brankas-hook-favorit.txt";
        document.body.appendChild(l); l.click(); l.remove();
        setTimeout(() => URL.revokeObjectURL(u), 1500);
        window.GS.UI?.toast("📄 File favorit .TXT diunduh!");
      };
    }
    ov.classList.add("on");
    this.paintVault();
  },

  paintVault() {
    const ls = document.getElementById("hkFavLs");
    if (!ls) return;
    const q = (document.getElementById("hkFavQ")?.value || "").trim().toLowerCase();
    const list = this.load().filter(x => !q || x.text.toLowerCase().includes(q));
    ls.innerHTML = "";
    if (!list.length) {
      const em = document.createElement("div");
      em.style.cssText = "text-align:center;padding:18px;font-size:.76rem;color:#94a3b8;";
      em.textContent = q ? "Tidak ada favorit yang cocok." : "Belum ada hook disimpan. Klik ☆ Simpan di kartu hasil.";
      ls.appendChild(em);
      return;
    }
    list.forEach(item => {
      const card = document.createElement("div");
      card.className = "hk-fav-it";
      const tx = document.createElement("div");
      tx.style.cssText = "font-weight:700;line-height:1.4;margin-bottom:6px;";
      tx.textContent = item.text;
      const bar = document.createElement("div");
      bar.style.cssText = "display:flex;align-items:center;gap:6px;flex-wrap:wrap;";
      const mt = document.createElement("span");
      mt.style.cssText = "font-size:.67rem;color:#94a3b8;margin-right:auto;";
      mt.textContent = `Skor ${item.score} • ${item.ts || ""}`;
      const b1 = document.createElement("button");
      b1.type = "button"; b1.className = "hk-btn"; b1.style.cssText = "padding:3px 8px;font-size:.68rem;";
      b1.textContent = "📋 Salin";
      b1.onclick = () => window.GS.UI?.copyText(item.text, "📋 Hook favorit disalin!");
      const b2 = document.createElement("button");
      b2.type = "button"; b2.className = "hk-btn"; b2.style.cssText = "padding:3px 8px;font-size:.68rem;color:#fca5a5;";
      b2.textContent = "Hapus";
      b2.onclick = () => {
        this.save(this.load().filter(x => x.id !== item.id));
        this.updateTopCount();
        this.paintVault();
      };
      bar.append(mt, b1, b2);
      card.append(tx, bar);
      ls.appendChild(card);
    });
  },

  evalHook(txt, plat) {
    const clean = String(txt || "").replace(/\s+/g, " ").trim();
    const words = clean ? clean.split(" ").length : 0;
    const rate = parseFloat(document.getElementById("rateRange")?.value || "1.1") || 1.1;
    const sec = +(words / (2.75 * rate)).toFixed(1);
    const info = window.GS.KB?.analyze ? window.GS.KB.analyze(clean, "umum", plat) : { subject: clean, vibe: "solusi" };
    const pred = window.GS.VR?.predict ? window.GS.VR.predict(clean, rate, info, plat) : { score: Math.min(88, 45 + words * 3) };
    const warns = window.GS.OPT?.scan ? window.GS.OPT.scan(clean, plat).length : 0;
    const fit = (sec >= 2.0 && sec <= 3.8) ? 8 : (sec > 0 && sec <= 4.5 ? 4 : -4);
    const score = clean ? Math.max(12, Math.min(99, Math.round((pred.score || 60) + fit - warns * 9))) : 0;
    return { score, words, sec, warns };
  },

  renderAB(hooks) {
    const anchor = document.getElementById("hkCalBox") || document.getElementById("ed-0")?.closest(".hk-card")?.parentElement || document.getElementById("hkPinBox");
    if (!anchor) return;
    let box = document.getElementById("hkAbBox");
    if (!box) {
      box = document.createElement("div");
      box.id = "hkAbBox";
      box.className = "hk-ab-box";
      anchor.insertAdjacentElement("afterend", box);
    }
    const getH = i => document.getElementById("ed-" + i)?.value?.trim() || hooks?.[i]?.text || "";
    const opts = hooks.map((_, i) => `<option value="${i}">Variasi #${i + 1}</option>`).join("") + '<option value="custom">Ketik Sendiri</option>';

    box.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
      '  <strong style="font-size:.84rem;color:#fde68a;">⚔️ A/B Duel Hook (Head-to-Head)</strong>' +
      '  <button type="button" id="hkAbRun" class="hk-btn hk-btn-play" style="padding:4px 9px;font-size:.7rem;">⚡ Adu Skor</button>' +
      '</div>' +
      '<div class="hk-ab-grid">' +
      '  <div id="hkAbCA" class="hk-ab-col"><select id="hkAbSA" class="hk-ab-sel" aria-label="Pilih Hook A">' + opts + '</select><textarea id="hkAbA" class="hk-ab-ta" aria-label="Teks Hook A"></textarea><div id="hkAbStA" class="hk-ab-stat"></div></div>' +
      '  <div id="hkAbCB" class="hk-ab-col"><select id="hkAbSB" class="hk-ab-sel" aria-label="Pilih Hook B">' + opts + '</select><textarea id="hkAbB" class="hk-ab-ta" aria-label="Teks Hook B"></textarea><div id="hkAbStB" class="hk-ab-stat"></div></div>' +
      '</div>' +
      '<div id="hkAbWin" class="hk-ab-win"></div>';

    const sA = document.getElementById("hkAbSA"), sB = document.getElementById("hkAbSB");
    const tA = document.getElementById("hkAbA"), tB = document.getElementById("hkAbB");
    sA.value = "0"; sB.value = hooks.length > 1 ? "1" : "custom";
    tA.value = getH(0); tB.value = hooks.length > 1 ? getH(1) : "";

    const compare = () => {
      const a = this.evalHook(tA.value, this._plat), b = this.evalHook(tB.value, this._plat);
      const fmt = x => `Skor: ${x.score}/99\nDurasi: ${x.sec} dtk (${x.words} kata)\nRisiko: ${x.warns ? x.warns + " kata!" : "Aman"}`;
      document.getElementById("hkAbStA").style.whiteSpace = "pre-line";
      document.getElementById("hkAbStB").style.whiteSpace = "pre-line";
      document.getElementById("hkAbStA").textContent = fmt(a);
      document.getElementById("hkAbStB").textContent = fmt(b);
      document.getElementById("hkAbCA").classList.toggle("win", a.score > b.score);
      document.getElementById("hkAbCB").classList.toggle("win", b.score > a.score);

      const wBox = document.getElementById("hkAbWin");
      wBox.innerHTML = "";
      const diff = Math.abs(a.score - b.score);
      const winSide = a.score === b.score ? "SERI" : (a.score > b.score ? "A" : "B");
      const msg = document.createElement("span");
      msg.textContent = winSide === "SERI"
        ? `⚖️ Skor imbang (${a.score}/99). Pilih yang paling natural kamu ucapkan.`
        : `🏆 Pemenang: Hook ${winSide} (+${diff} poin) — ${((winSide === "A" ? a : b).warns === 0 ? "aman shadowban" : "perlu pertajam")} & durasi ${(winSide === "A" ? a : b).sec} dtk.`;
      wBox.appendChild(msg);
      if (winSide !== "SERI") {
        const cp = document.createElement("button");
        cp.type = "button"; cp.className = "hk-btn"; cp.style.cssText = "margin-left:8px;padding:3px 8px;font-size:.69rem;";
        cp.textContent = "📋 Salin Pemenang";
        cp.onclick = () => window.GS.UI?.copyText((winSide === "A" ? tA.value : tB.value).trim(), `🏆 Hook ${winSide} disalin!`);
        wBox.appendChild(cp);
      }
    };

    sA.onchange = () => { if (sA.value !== "custom") tA.value = getH(+sA.value); compare(); };
    sB.onchange = () => { if (sB.value !== "custom") tB.value = getH(+sB.value); compare(); };
    document.getElementById("hkAbRun").onclick = compare;
    compare();
  },

  attach(res, hooks) {
    this.injectCSS();
    this._hooks = hooks || [];
    this._plat = document.querySelector("[data-plat].active")?.dataset?.plat || "tiktok";
    this.mountTopBtn();
    this._hooks.forEach((h, i) => {
      const card = document.getElementById("ed-" + i)?.closest(".hk-card");
      const acts = card?.querySelector(".hk-acts");
      if (!acts || document.getElementById("fav-" + i)) return;
      const cur = document.getElementById("ed-" + i)?.value?.trim() || h.text || "";
      const saved = this.has(cur);
      const b = document.createElement("button");
      b.type = "button"; b.id = "fav-" + i;
      b.className = "hk-btn" + (saved ? " hk-fav-on" : "");
      b.textContent = saved ? "⭐ Tersimpan" : "☆ Simpan";
      b.onclick = () => this.toggleFav(document.getElementById("ed-" + i)?.value?.trim() || h.text || "", b);
      acts.appendChild(b);
    });
    if (this._hooks.length) this.renderAB(this._hooks);
  }
};

(() => {
  const GS = window.GS;
  const boot = () => GS.VAB.mountTopBtn();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(boot, 400));
  else setTimeout(boot, 400);
  window.addEventListener("load", () => setTimeout(boot, 800));
  if (GS.RN && GS.RN.renderAll) {
    const orig = GS.RN.renderAll;
    GS.RN.renderAll = function(res, ui, hooks) {
      const r = orig.apply(this, arguments);
      try { GS.VAB.attach(res, hooks); } catch {}
      return r;
    };
  }
})();
// === AKHIR FILE ===
                 
