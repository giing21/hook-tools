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
  GAME: /\b(hok|honor\s*of\s*kings|hokesports|shinehok|ttg|kic|kwc|ewc|ikl|mlbb|mobile\s*legends|mpl|pubg|free\s*fire|valorant|esports?|moba|hero|jungler|rank|patch|meta)\b/i,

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
    document.querySelectorAll(".hk-panel button").forEach(b => {
      const t = (b.textContent || "").trim();
      if (/Buat\s*5\s*Hook|Bedah\s*Video\s*Sepi\s*Sekarang/i.test(t) && !b.classList.contains("hk-tab")) {
        b.classList.add("hk-cta-main");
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

  cleanResultUI() {
    const rawTopic = document.querySelector(".hk-panel textarea")?.value?.trim() || "";
    const platName = this.PLAT_NAMES[window.GS._plat || "tiktok"] || "TikTok FYP";

    // 1. Rapikan Target Audiens / Pemicu Emosi / Sudut Pandang yang menempel
    document.querySelectorAll("div,p,li").forEach(el => {
      if (el.children.length !== 2) return;
      const a = el.children[0], b = el.children[1];
      const lbl = (a.textContent || "").trim();
      if (/^(Target Audiens|Pemicu Emosi|Sudut Pandang)$/i.test(lbl) && !el.classList.contains("hk-meta-row")) {
        el.classList.add("hk-meta-row");
        a.classList.add("hk-meta-k");
        b.classList.add("hk-meta-v");
      }
    });

    // 2. Saring tampilan banner Sinkron Tren Harian yang tidak relevan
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
        el.textContent = platName + " •" + parts.slice(1).join("•");
      }
    });

    // 3. Hapus tombol duplikat Prompter & Simpan di tiap kartu hasil
    document.querySelectorAll(".hk-card .hk-acts").forEach(acts => {
      const hasNewPrm = Boolean(acts.querySelector('[id^="prm-"]'));
      const hasNewFav = Boolean(acts.querySelector('[id^="fav-"]'));
      Array.from(acts.querySelectorAll("button")).forEach(b => {
        const tx = (b.textContent || "").trim();
        if (hasNewPrm && /Prompter/i.test(tx) && !/^prm-/.test(b.id)) b.style.display = "none";
        if (hasNewFav && /Simpan/i.test(tx) && !/^fav-/.test(b.id)) b.style.display = "none";
      });
    });

    // 4. Sembunyikan elemen audio kosong & rapikan pil hashtag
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
    
