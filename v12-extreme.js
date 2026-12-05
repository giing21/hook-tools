(() => {
  "use strict";
  const GS = window.GS || {};

  // 1. Polish CSS: ruang aman bottom-widget, scroll tabel 320px, tap-target Lighthouse
  function injectV12CSS() {
    if (document.getElementById("hkV12Css")) return;
    const s = document.createElement("style");
    s.id = "hkV12Css";
    s.textContent =
      ".hk-app{margin-top:0!important;padding-bottom:84px!important}" +
      ".hk-tbl-wrap{width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}" +
      ".hk-cmp th,.hk-cmp td{white-space:nowrap}.hk-cmp td:first-child{white-space:normal;min-width:132px}" +
      ".hk-chip,.hk-radar-btn{min-height:28px;display:inline-flex;align-items:center;justify-content:center}";
    document.head.appendChild(s);
  }

  // 2. Security Fix: Anti DOM-XSS pada Overlay Storyboard (v8-pack.js)
  if (GS.PACK && GS.PACK.makeOverlay) {
    const origOv = GS.PACK.makeOverlay.bind(GS.PACK);
    GS.PACK.makeOverlay = text => origOv(String(text || "").replace(/[<>"'&]/g, ""));
  }

  // 3. Bug Fix: Canvas Word-Wrap Utuh + Live Rate/Platform pada Kartu Skor PNG (v11-growth.js)
  if (GS.GRW) {
    GS.GRW.wrap = function(c, text, x, y, maxW, lh, maxL) {
      const words = String(text || "").split(/\s+/).filter(Boolean);
      const lines = [];
      let cur = "";
      for (let i = 0; i < words.length; i++) {
        const test = cur ? cur + " " + words[i] : words[i];
        if (c.measureText(test).width > maxW && cur) {
          lines.push(cur);
          cur = words[i];
          if (lines.length === maxL - 1) {
            const rest = words.slice(i).join(" ");
            if (c.measureText(rest).width <= maxW) lines.push(rest);
            else {
              let last = rest;
              while (last.length > 3 && c.measureText(last + "...").width > maxW) last = last.slice(0, -1).trim();
              lines.push(last + "...");
            }
            cur = "";
            break;
          }
        } else cur = test;
      }
      if (cur && lines.length < maxL) lines.push(cur);
      lines.forEach((ln, idx) => c.fillText(ln, x, y + idx * lh));
    };

    const origExp = GS.GRW.exportScoreCard.bind(GS.GRW);
    GS.GRW.exportScoreCard = function(i) {
      const rEl = document.getElementById("rateRange");
      if (rEl) this._state.rate = parseFloat(rEl.value || "1.1");
      const pBtn = document.querySelector(".hk-plat-btn.active");
      if (pBtn && pBtn.dataset.p) {
        this._state.plat = pBtn.dataset.p;
        if (this._state.info && GS.KB?.plats?.[pBtn.dataset.p]) {
          this._state.info.platform = GS.KB.plats[pBtn.dataset.p];
        }
      }
      return origExp(i);
    };
  }

  // 4. Performa & Baterai: Auto-Pause Ticker 84-120 FPS Saat Di-Scroll Keluar Layar
  if (GS.UI) {
    GS.UI._inView = true;
    const origSync = GS.UI.syncLoop.bind(GS.UI);
    GS.UI.syncLoop = function() {
      if (!this._inView) {
        cancelAnimationFrame(this._loopRaf);
        this._loopRaf = null;
        const p = document.getElementById("hkFps");
        if (p) p.textContent = "Hemat • Offscreen";
        return;
      }
      return origSync();
    };
    const origRH = GS.UI.renderHist.bind(GS.UI);
    GS.UI.renderHist = function(list) {
      this._inView = true;
      return origRH(list);
    };
    const origBoot = GS.UI.boot;
    GS.UI.boot = function() {
      injectV12CSS();
      const ui = origBoot.apply(this, arguments);
      const tk = document.getElementById("hkTkBox");
      if (tk && "IntersectionObserver" in window) {
        new IntersectionObserver(ents => {
          GS.UI._inView = ents[0].isIntersecting;
          GS.UI.syncLoop();
        }, { threshold: 0.05 }).observe(tk);
      }
      const chips = document.getElementById("quickChips");
      if (chips && !chips._v12) {
        chips._v12 = true;
        chips.addEventListener("click", e => {
          if (e.target.closest(".hk-chip") && GS.REH?.active) {
            document.querySelector('#hkModeTabs [data-m="new"]')?.click();
          }
        }, true);
      }
      return ui;
    };
  }

  // 5. Kualitas Output: Sisipkan CTA Brand Vault SEBELUM Blok Hashtag
  if (GS.VLT) {
    GS.VLT.applyVoice = function(res) {
      const prof = this.activeProfile();
      if (!prof || prof.id === "off" || !res?.hooks) return res;
      const tag = prof.name.replace(/^[^\w]+/, "").trim();
      res.hooks.forEach(h => {
        if (!h.script || !prof.cta) return;
        const hasG = prof.greet && new RegExp("\\b" + prof.greet.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i").test(prof.cta);
        const line = prof.greet && !hasG ? `Yuk ${prof.greet}, ${prof.cta[0].toLowerCase() + prof.cta.slice(1)}` : prof.cta;
        if (/\[CTA[^\]]*\]/i.test(h.script)) {
          h.script = h.script.replace(/(\[CTA[^\]]*\]\n)[^\n]+/i, (_, p1) => p1 + line);
        } else if (!h.script.includes(prof.cta)) {
          const hashRe = /(\n\n(?:Hashtag:\s*)?(?:#[a-zA-Z0-9_]+\s*)+)$/i;
          h.script = hashRe.test(h.script) ? h.script.replace(hashRe, `\n\n${line}$1`) : `${h.script}\n\n${line}`;
        }
      });
      if (res.engine && !res.engine.includes(tag)) res.engine = `${res.engine} • ${tag}`;
      return res;
    };
  }

  // 6. Anti-Spam Kuota: Tolak Input Hanya Angka/Emoji Tanpa Huruf
  if (GS.NET && GS.NET.validate) {
    const origVal = GS.NET.validate.bind(GS.NET);
    GS.NET.validate = function(raw) {
      const r = origVal(raw);
      if (r.err) return r;
      if (!/[a-zA-Z]/.test(r.text)) return { err: "Masukkan minimal 1 kata yang jelas (bukan angka/emoji saja)." };
      return r;
    };
  }

  // 7. Lighthouse Accessibility + Mobile Table Scroll Wrapper
  function patchA11y() {
    const map = {
      hkAbA: "Pilih opsi hook A", hkAbB: "Pilih opsi hook B",
      hkVltSel: "Pilih profil Brand Voice", hkVltGreet: "Sapaan audiens",
      hkVltCta: "Kalimat CTA andalan", hkReViews: "Rentang views video lama"
    };
    Object.entries(map).forEach(([id, lbl]) => {
      const el = document.getElementById(id);
      if (el && !el.getAttribute("aria-label")) el.setAttribute("aria-label", lbl);
    });
    document.querySelectorAll(".hk-editor").forEach((ta, i) => {
      if (!ta.getAttribute("aria-label")) ta.setAttribute("aria-label", "Edit teks hook " + (i + 1));
    });
    const tbl = document.querySelector(".hk-cmp");
    if (tbl && tbl.parentElement && !tbl.parentElement.classList.contains("hk-tbl-wrap")) {
      const w = document.createElement("div");
      w.className = "hk-tbl-wrap";
      tbl.parentNode.insertBefore(w, tbl);
      w.appendChild(tbl);
    }
  }
  ["RN", "PRO", "VLT", "SHW"].forEach(k => {
    const mod = GS[k];
    const fn = k === "RN" ? "renderAll" : k === "PRO" ? "paintBattle" : k === "VLT" ? "paintVault" : "mount";
    if (mod && mod[fn]) {
      const orig = mod[fn].bind(mod);
      mod[fn] = function() { const r = orig.apply(this, arguments); patchA11y(); return r; };
    }
  });

  // 8. Integrasi 4 Uji Extreme Otomatis ke Panel ?test=admin
  if (/[?&]test=admin\b/.test(location.search)) {
    setTimeout(() => {
      const btn = document.getElementById("hkRunLocal");
      if (!btn) return;
      const origClick = btn.onclick;
      btn.onclick = async function() {
        if (origClick) await origClick.apply(this, arguments);
        const log = document.getElementById("hkStLog");
        if (!log) return;
        const xssClean = !/[<>]/.test(GS.PACK.makeOverlay("<img src=x onerror=alert(1)> tes overlay"));
        const noEmojiOnly = Boolean(GS.NET.validate("12345 🏆🔥👑")?.err);
        const vKey = GS.VLT.KEY, sv = localStorage.getItem(vKey);
        GS.VLT.saveState({ activeId: "game", list: [{ id: "off", name: "Def", greet: "", cta: "" }, { id: "game", name: "Gaming", greet: "bro", cta: "Komen di bawah!" }] });
        const mk = { engine: "Pro", hooks: [{ script: "[HOOK]\nTes\n\n#KIC2026 #HoK" }] };
        GS.VLT.applyVoice(mk);
        const ctaBeforeHash = mk.hooks[0].script.indexOf("Komen di bawah!") < mk.hooks[0].script.indexOf("#KIC2026");
        if (sv === null) localStorage.removeItem(vKey); else localStorage.setItem(vKey, sv);
        GS.VLT.paintVault();
        const a11yOk = Boolean(document.querySelector(".hk-tbl-wrap")) && Boolean(document.getElementById("hkVltSel")?.getAttribute("aria-label"));
        log.textContent +=
          `--- EXTREME AUDIT (v12) ---\n` +
          `${xssClean ? "✅ PASS" : "❌ FAIL"} | 13. Anti DOM-XSS Overlay\n` +
          `${noEmojiOnly ? "✅ PASS" : "❌ FAIL"} | 14. Tolak Spam Angka/Emoji\n` +
          `${ctaBeforeHash ? "✅ PASS" : "❌ FAIL"} | 15. CTA Vault Di Atas Hashtag\n` +
          `${a11yOk ? "✅ PASS" : "❌ FAIL"} | 16. Lighthouse A11y & Tabel 320px\n`;
      };
    }, 1100);
  }

  GS.V12 = true;
})();
// === AKHIR FILE ===
      
