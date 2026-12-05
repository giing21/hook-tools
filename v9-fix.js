(() => {
  "use strict";
  const GS = window.GS || {};

  // 1. Fix Auto-Localizer: jangan ubah 2K/4K/8K/16K/24K jadi "ribu" & cegah klik label slider
  if (GS.LOC) {
    GS.LOC.localize = function(str) {
      let s = String(str || "");
      const mRe = "Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t|tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?";
      s = s.replace(new RegExp("\\b(" + mRe + ")\\.?\\s+(\\d{1,2})\\b", "gi"), (_, m, d) => `${d} ${this.months[m.slice(0, 3).toLowerCase()] || m}`);
      s = s.replace(new RegExp("\\b(\\d{1,2})\\s+(" + mRe + ")\\.?\\b", "gi"), (_, d, m) => `${d} ${this.months[m.slice(0, 3).toLowerCase()] || m}`);
      return s.replace(/\b(?:UTC|GMT)\s*\+?\s*7\b/gi, "WIB")
        .replace(/\b(?:UTC|GMT)\s*\+?\s*8\b/gi, "WITA")
        .replace(/\b(?:UTC|GMT)\s*\+?\s*9\b/gi, "WIT")
        .replace(/\b(\d+(?:[.,]\d+)?)\s*K\b/gi, (full, n) => /^(2|4|8|16|24)$/.test(n) ? full : `${n} ribu`)
        .replace(/\b(\d+(?:[.,]\d+)?)\s*M\b/g, "$1 juta");
    };
    const origFit = GS.LOC.mountFitBtn.bind(GS.LOC);
    GS.LOC.mountFitBtn = function() {
      origFit();
      const b = document.getElementById("hkFitBtn");
      if (b) b.onclick = e => { e.preventDefault(); e.stopPropagation(); GS.LOC.autoFit(); };
    };
  }

  // 2. Fix CTX.parse agar membaca format tanggal Indonesia ("26 Desember, Jakarta")
  if (GS.CTX && GS.CTX.parse) {
    const origP = GS.CTX.parse.bind(GS.CTX);
    GS.CTX.parse = function(raw) {
      const p = origP(raw);
      if (!p.dateLoc && p.cleanBody) {
        const m = p.cleanBody.match(/\b\d{1,2}\s+(?:Jan(?:uari)?|Feb(?:ruari)?|Mar(?:et)?|Apr(?:il)?|Mei|Jun(?:i)?|Jul(?:i)?|Agu(?:stus)?|Sep(?:tember)?|Okt(?:ober)?|Nov(?:ember)?|Des(?:ember)?)(?:[,\s]+[A-Z][a-zA-Z]+)?/i);
        if (m) p.dateLoc = m[0].trim();
      }
      return p;
    };
  }

  // 3. Fix Cache Mutation & lokalisasi tanggal sebelum kirim ke Cloud AI
  if (GS.NET) {
    const store = new Map();
    const keyOf = k => `${k}|v:${GS.VLT?.activeProfile?.().id || "off"}|r:${GS.REH?.active ? 1 : 0}`;
    const clone = o => JSON.parse(JSON.stringify(o));
    GS.NET._cache = {
      get size() { return store.size; },
      has(k) { return store.has(keyOf(k)); },
      get(k) { const v = store.get(keyOf(k)); return v ? clone(v) : undefined; },
      set(k, v) { if (store.size >= 25) store.clear(); store.set(keyOf(k), clone(v)); return this; },
      clear() { store.clear(); }
    };
    const origGen = GS.NET.generate.bind(GS.NET);
    GS.NET.generate = async function(rawText, niche, tone, plat, mode, hp) {
      const locRaw = GS.LOC ? GS.LOC.localize(rawText) : rawText;
      return origGen(locRaw, niche, tone, plat, mode, hp);
    };
  }

  // 4. Fix Brand Vault: aktifkan sapaan (greet) + cegah duplikasi label engine
  if (GS.VLT) {
    GS.VLT.applyVoice = function(res) {
      const prof = this.activeProfile();
      if (!prof || prof.id === "off" || !res?.hooks) return res;
      const tag = prof.name.replace(/^[^\w]+/, "").trim();
      res.hooks.forEach(h => {
        if (!h.script || !prof.cta) return;
        const hasG = prof.greet && new RegExp("\\b" + prof.greet.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i").test(prof.cta);
        const ctaLine = prof.greet && !hasG
          ? `Yuk ${prof.greet}, ${prof.cta[0].toLowerCase() + prof.cta.slice(1)}`
          : prof.cta;
        if (/\[CTA[^\]]*\]/i.test(h.script)) {
          h.script = h.script.replace(/(\[CTA[^\]]*\]\n)[^\n]+/i, (_, p1) => p1 + ctaLine);
        } else if (!h.script.includes(prof.cta)) {
          h.script += "\n\n" + ctaLine;
        }
      });
      if (res.engine && !res.engine.includes(tag)) res.engine = `${res.engine} • ${tag}`;
      return res;
    };
  }

  // 5. Fix Re-Hooker: buang klise bersih tanpa menempel prefix ganda
  if (GS.REH && GS.REH.diagnose) {
    const origD = GS.REH.diagnose.bind(GS.REH);
    GS.REH.diagnose = function(oldText, plat) {
      const oto = origD(oldText, plat);
      let c = GS.OPT ? GS.OPT.sanitize(oldText, plat).text : String(oldText || "");
      c = c.replace(/^(halo|hai|assalam\w*|selamat\s+\w+|oke|nah|jadi\s+gini)[,!.\s]*/gi, "")
           .replace(/^(kali\s+ini|di\s+video\s+ini|hari\s+ini)\s+(aku|saya|kita)\s+(mau|akan)\s+(bahas|kasih\s+tahu|share)\s*/gi, "")
           .replace(/^(stop\s+pakai\s+cara\s+lama\s+soal|90\s*persen\s+orang\s+rugi\s+di|jarang\s+ada\s+yang\s+spill\s+rahasia|bukan\s+cara\s+lama,\s*1\s*pola)\s*/gi, "")
           .replace(/\s+/g, " ").trim();
      if (c.length >= 4) oto.core = c;
      return oto;
    };
  }

  // 6. Fix syncEdit aman karakter "$" + sanitasi caption per baris (jaga line-break)
  if (GS.AU) {
    GS.AU.syncEdit = function(i, newText, ctx) {
      const it = ctx.hooks[i];
      if (!it) return;
      it.text = newText;
      if (it.script) {
        it.script = it.script.replace(/(\[HOOK[^\]]*\]\n)[^\n]+/i, (_, p1) => p1 + newText);
        if (GS.OPT && !GS.OPT.scan(newText, ctx.plat).length) {
          it.script = it.script.split("\n").map(l => l.trim() ? GS.OPT.sanitize(l, ctx.plat).text : "").join("\n");
        }
        const sc = document.getElementById("sc-" + i);
        if (sc) sc.textContent = it.script;
      }
      const au = document.getElementById("au-" + i), dl = document.getElementById("dl-" + i);
      if (au && au.src) { if (this.activeIdx === i) this.stop(); au.removeAttribute("src"); au.style.display = "none"; }
      if (dl) dl.style.display = "none";
      GS.RN.updateMeta(i, ctx.hooks, ctx.rate, ctx.info, ctx.plat);
      GS.RN.syncStars(ctx.area, ctx.hooks, ctx.favs);
    };
  }

  // 7. Sinkronisasi komentar Multi-Output saat pindah platform & jaga label tombol Re-Hooker
  if (GS.PACK && GS.PACK.mountPanel) {
    const origMp = GS.PACK.mountPanel.bind(GS.PACK);
    GS.PACK.mountPanel = function(res, hooks, plat) {
      this._last = { res, hooks };
      return origMp(res, hooks, plat);
    };
  }
  if (GS.UI && GS.UI.boot) {
    const origBoot = GS.UI.boot;
    GS.UI.boot = function(pref, onPlat, onHist) {
      const wrapPlat = p => {
        onPlat(p);
        if (GS.PACK?._last) GS.PACK.mountPanel(GS.PACK._last.res, GS.PACK._last.hooks, p);
      };
      const ui = origBoot.call(this, pref, wrapPlat, onHist);
      const btn = document.getElementById("generateBtn");
      if (btn && window.MutationObserver) {
        new MutationObserver(() => {
          if (GS.REH?.active && !btn.disabled && btn.textContent.includes("Buat 5 Hook")) {
            btn.textContent = "🩺 Bedah Kebocoran & Buat 5 Re-Hook";
          }
        }).observe(btn, { childList: true });
      }
      return ui;
    };
  }
  GS.V9 = true;
})();
// === AKHIR FILE ===
        
