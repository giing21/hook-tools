window.GS = window.GS || {};
window.GS.MFIX = {
  PLAT_NAMES: { tiktok: "TikTok FYP", reels: "IG Reels", shorts: "YT Shorts", shopee: "Shopee Video" },
  STOP: new Set([
    "yang","dan","di","ke","dari","untuk","pada","dengan","ini","itu","adalah","atau","juga","ada",
    "vs","match","final","finals","grand","live","coach","tim","team","game","play","juara","champions",
    "menang","kalah","laga","viral","terbaru","baru","tips","cara","video","review","update","jadwal",
    "hasil","skor","info","berita","resmi","2025","2026","the","and","for","with","that","this","from",
    "how","what","know","made","youtube","tiktok","reels","shorts","shopee","wib","wita","utc","jam"
  ]),
  SPORT: /\b(u-?17|u-?19|u-?20|u-?23|sepak\s*bola|sepakbola|bola|liga|fifa|timnas|persib|persija|ajax|utrecht|stuttgart|elversberg|arsenal|liverpool|barcelona|madrid|gol|kiper|stadion)\b/i,
  GAME: /\b(hok|honor\s*of\s*kings|hokesports|shinehok|ttg|kic\d*|kws\d*|kwc|ewc|ikl|hyve|mlbb|mobile\s*legends|mpl|pubg|free\s*fire|valorant|esports?|gaming|gamer|moba|hero|jungler|rank|patch|meta)\b/i,
  SELL: /\b(jual|jualan|promo|diskon|cashback|checkout|keranjang|shopee|toko|dagang|pembeli|omset|laris|harga|reseller|produk|umkm)\b/i,
  STORY: /\b(pov|curhat|cerita|kisah|pengalaman|pulang\s*kerja|shift\s*malam|sendirian|vlog|keseharian)\b/i,
  CTA_RE: /Buat\s*5?\s*Hook|Bedah\s*Video\s*Sepi\s*Sekarang|Anti-Spam\s*•\s*Tunggu|Sedang\s*Meracik/i,

  injectCSS() {
    if (document.getElementById("hkMfixCss")) return;
    const s = document.createElement("style");
    s.id = "hkMfixCss";
    s.textContent =
      "[data-hk-cta='1'],.hk-cta-main{display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;min-height:48px!important;margin-top:12px!important;border:none!important;border-radius:12px!important;background:linear-gradient(135deg,#0284c7,#06b6d4)!important;color:#fff!important;font-size:.94rem!important;font-weight:800!important;box-shadow:0 6px 18px rgba(6,182,212,.28)!important}" +
      "[data-hk-cta='1']:disabled,.hk-cta-main:disabled{opacity:.82!important;background:#1e293b!important;border:1px solid rgba(148,163,184,.35)!important;color:#cbd5e1!important;box-shadow:none!important}" +
      ".hk-meta-row{display:flex!important;flex-direction:column!important;gap:3px!important;padding:8px 10px!important;margin:6px 0!important;background:#09111f!important;border:1px solid rgba(148,163,184,.18)!important;border-radius:10px!important}" +
      ".hk-meta-k{display:block!important;font-size:.69rem!important;font-weight:800!important;color:#7dd3fc!important;text-transform:uppercase!important;letter-spacing:.04em!important}" +
      ".hk-meta-v{display:block!important;font-size:.82rem!important;font-weight:600!important;color:#f8fafc!important;line-height:1.45!important}";
    document.head.appendChild(s);
  },

  norm(s) {
    return String(s || "").toLowerCase().replace(/u-(\d{2})/g, "u$1").replace(/prancis/g, "perancis")
      .replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(w => w.length >= 3 && !this.STOP.has(w));
  },

  isTrendOk(topic, trend) {
    const tr = String(trend || "").trim();
    if (!tr || tr.length < 3) return false;
    const tp = String(topic || "");
    if (this.GAME.test(tp) && this.SPORT.test(tr) && !this.GAME.test(tr)) return false;
    if (this.SPORT.test(tp) && this.GAME.test(tr) && !this.SPORT.test(tr)) return false;
    const tSet = new Set(this.norm(tp));
    const trW = Array.from(new Set(this.norm(tr)));
    if (!tSet.size || !trW.length) return false;
    let hit = 0;
    trW.forEach(w => { if (tSet.has(w)) hit++; });
    return trW.length === 1 ? (hit === 1 && trW[0].length >= 5) : hit >= 2;
  },

  detectNiche(txt) {
    const s = String(txt || "");
    if (this.GAME.test(s)) return "gaming";
    if (this.SELL.test(s)) return "jualan";
    if (this.STORY.test(s)) return "cerita";
    return "";
  },

  detectPlatKey(txt) {
    const t = String(txt || "").toLowerCase();
    if (/tiktok/.test(t)) return "tiktok";
    if (/reels|instagram|\big\b/.test(t)) return "reels";
    if (/shorts|youtube|\byt\b/.test(t)) return "shorts";
    if (/shopee/.test(t)) return "shopee";
    return "";
  },

  bindPlatforms() {
    const btns = Array.from(document.querySelectorAll(".hk-panel button, [data-plat], [data-platform]"))
      .filter(b => this.detectPlatKey(b.dataset?.plat || b.dataset?.platform || b.textContent));
    if (!btns.length) return;

    const grp = btns[0].parentElement;
    if (grp && btns.every(b => b.parentElement === grp)) grp.classList.add("hk-plat-grid");

    const cur = window.GS._plat || btns.find(b => b.classList.contains("active"))?.dataset?.plat || "tiktok";
    window.GS._plat = cur;

    const paint = sel => {
      window.GS._plat = sel;
      btns.forEach(b => {
        const k = b.dataset.plat || this.detectPlatKey(b.textContent);
        const on = k === sel;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
    };

    btns.forEach(b => {
      const k = b.dataset.plat || b.dataset.platform || this.detectPlatKey(b.textContent);
      b.dataset.plat = k;
      b.classList.add("hk-plat-btn");
      if (b.dataset.mfixBound) return;
      b.dataset.mfixBound = "1";
      b.addEventListener("click", () => {
        paint(k);
        setTimeout(() => paint(k), 25);
        window.GS.UI?.toast("Platform: " + (this.PLAT_NAMES[k] || k));
      });
    });
    paint(window.GS._plat);
  },

  styleCTA() {
    document.querySelectorAll("button").forEach(b => {
      if (b.classList.contains("hk-tab") || b.classList.contains("hk-chip") || b.classList.contains("hk-plat-btn")) return;
      const t = (b.textContent || "").trim();
      if (this.CTA_RE.test(t)) {
        b.classList.add("hk-cta-main");
        b.dataset.hkCta = "1";
      }
    });
  },

  patchFetch() {
    if (window._hkMfixFetch || typeof window.fetch !== "function") return;
    window._hkMfixFetch = true;
    const origFetch = window.fetch.bind(window);
    window.fetch = (input, init) => {
      try {
        const url = typeof input === "string" ? input : (input?.url || "");
        if (/api-giing\.vercel\.app\/api\/chat/i.test(url) && init && typeof init.body === "string") {
          const obj = JSON.parse(init.body);
          if (window.GS._plat) obj.platform = window.GS._plat;
          const det = this.detectNiche(obj.topic);
          if (det === "gaming" && (!obj.niche || obj.niche === "umum" || obj.niche === "edukasi")) obj.niche = "gaming";
          if (obj.trendCtx && !this.isTrendOk(obj.topic, obj.trendCtx)) {
            obj.trendCtx = "";
            window.GS._trendBlocked = true;
          } else {
            window.GS._trendBlocked = false;
          }
          init = Object.assign({}, init, { body: JSON.stringify(obj) });
        }
      } catch {}
      return origFetch(input, init);
    };
  },

  patchToast() {
    const UI = window.GS.UI;
    if (UI && UI.toast && !UI._mfixToast) {
      UI._mfixToast = true;
      const orig = UI.toast.bind(UI);
      let tmr = null;
      UI.toast = function(msg) {
        const r = orig(msg);
        clearTimeout(tmr);
        tmr = setTimeout(() => {
          document.querySelectorAll(".hk-toast,#hkToast").forEach(el => {
            el.classList.remove("show", "on", "active");
          });
        }, 2600);
        return r;
      };
    }
  },

  cleanMeta() {
    const metaRe = /^(Target Audiens|Pemicu Emosi|Sudut Pandang)\s*:?$/i;
    Array.from(document.querySelectorAll("b, strong, span")).forEach(valEl => {
      if (valEl.classList.contains("hk-meta-v") || valEl.classList.contains("hk-meta-k")) return;
      const valTxt = (valEl.textContent || "").trim();
      if (!valTxt || metaRe.test(valTxt)) return;

      let prev = valEl.previousSibling;
      while (prev && prev.nodeType === 3 && !prev.textContent.trim()) prev = prev.previousSibling;
      if (!prev) return;
      const lbl = (prev.textContent || "").trim();
      if (!metaRe.test(lbl)) return;

      const parent = valEl.parentElement;
      if (!parent || parent === document.body) return;
      const cleanLbl = lbl.replace(/:$/, "");

      const sigNodes = Array.from(parent.childNodes).filter(n =>
        !(n.nodeType === 3 && !n.textContent.trim()) && n.nodeName !== "BR"
      );
      if (sigNodes.length === 2 && sigNodes[0] === prev && sigNodes[1] === valEl) {
        if (prev.nodeType === 3) {
          const sp = document.createElement("span");
          sp.className = "hk-meta-k";
          sp.textContent = cleanLbl;
          parent.replaceChild(sp, prev);
        } else {
          prev.classList.add("hk-meta-k");
        }
        valEl.classList.add("hk-meta-v");
        parent.classList.add("hk-meta-row");
      } else {
        const row = document.createElement("div");
        row.className = "hk-meta-row";
        const sp = document.createElement("span");
        sp.className = "hk-meta-k";
        sp.textContent = cleanLbl;
        valEl.classList.add("hk-meta-v");
        parent.insertBefore(row, prev);
        row.appendChild(sp);
        row.appendChild(valEl);
        if (prev.parentNode) prev.parentNode.removeChild(prev);
        if (row.nextSibling && row.nextSibling.nodeName === "BR") row.nextSibling.remove();
      }
    });
  },

  cleanResultUI() {
    this.injectCSS();
    this.styleCTA();
    this.cleanMeta();

    const rawTopic = document.querySelector(".hk-panel textarea")?.value?.trim() || "";
    const platName = this.PLAT_NAMES[window.GS._plat || "tiktok"] || "TikTok FYP";

    document.querySelectorAll("div,p,span").forEach(el => {
      const tx = (el.textContent || "").trim();
      if (/^🔥\s*Sinkron Tren Harian/i.test(tx) && el.children.length === 0) {
        const trPart = tx.split(":").slice(1).join(":").trim();
        if (window.GS._trendBlocked || (rawTopic && !this.isTrendOk(rawTopic, trPart))) {
          el.textContent = "🎯 Mode Fokus Topik: 100% Terkunci ke Konteks Asli (tren tak relevan disaring)";
          el.style.color = "#6ee7b7";
        }
      }
      if (/^(TikTok FYP|IG Reels|YT Shorts|Shopee Video)\s*•/i.test(tx) && el.children.length === 0) {
        const parts = tx.split("•");
        let nLbl = (parts.slice(1).join("•") || "").trim();
        const scopeTxt = rawTopic + " " + (el.parentElement?.parentElement?.textContent || "").slice(0, 350);
        const det = this.detectNiche(scopeTxt);
        if (det && /^(EDUKASI|UMUM|SMART|AUTO)$/i.test(nLbl)) nLbl = det.toUpperCase();
        el.textContent = platName + " • " + (nLbl || "UMUM");
      }
    });

    document.querySelectorAll(".hk-card .hk-acts").forEach(acts => {
      const hasNewPrm = Boolean(acts.querySelector('[id^="prm-"]'));
      const hasNewFav = Boolean(acts.querySelector('[id^="fav-"]'));
      Array.from(acts.querySelectorAll("button")).forEach(b => {
        const tx = (b.textContent || "").trim();
        if (hasNewPrm && /Prompter/i.test(tx) && !/^prm-/.test(b.id)) b.style.display = "none";
        if (hasNewFav && /Simpan/i.test(tx) && !/^fav-/.test(b.id)) b.style.display = "none";
      });
    });

    document.querySelectorAll("audio").forEach(a => {
      if (!a.getAttribute("src")) a.style.display = "none";
      else a.style.display = "block";
    });
    document.querySelectorAll("span,button,a").forEach(el => {
      const tx = (el.textContent || "").trim();
      if (/^#[a-zA-Z0-9_]{2,32}$/.test(tx) && !el.classList.contains("hk-tchip")) {
        el.classList.add("hk-tag-pill");
      }
    });
  },

  init() {
    this.injectCSS();
    this.patchFetch();
    this.patchToast();
    this.bindPlatforms();
    this.styleCTA();
    this.cleanResultUI();
  }
};

(() => {
  const GS = window.GS;
  const run = () => GS.MFIX.init();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(run, 150));
  else setTimeout(run, 150);
  window.addEventListener("load", () => { run(); setTimeout(run, 700); });
  document.addEventListener("click", () => setTimeout(() => { try { GS.MFIX.styleCTA(); } catch {} }, 120));
  if (GS.RN && GS.RN.renderAll) {
    const orig = GS.RN.renderAll;
    GS.RN.renderAll = function() {
      const r = orig.apply(this, arguments);
      setTimeout(() => { try { GS.MFIX.cleanResultUI(); } catch {} }, 60);
      return r;
    };
  }
})();
// === AKHIR FILE ===
