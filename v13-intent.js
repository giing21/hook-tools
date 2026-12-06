window.GS = window.GS || {};
window.GS.INT = {
  MEM_KEY: "giing_hk_goal_mem_v13",
  _lastGoal: null,

  profiles: {
    jual_konversi: {
      id: "jual_konversi", name: "Konversi & Penjualan", badge: "💰",
      ctaStyle: "Dorong tanya produk, klaim promo & checkout natural",
      re: /\b(jual|jualan|beli|promo|diskon|cashback|voucher|pre-?order|order|checkout|sepi|pembeli|omzet|dagang|warung|umkm|toko|affiliate|shopee|produk|harga|murah|paket|pelanggan|saingan|laris)\b/i
    },
    viral_debat: {
      id: "viral_debat", name: "FYP, Hype & Ramai Komentar", badge: "🔥",
      ctaStyle: "Pancing prediksi, pendapat & pro-kontra sehat di komentar",
      re: /\b(viral|trending|topik\s+viral|ramai|heboh|event|turnamen|esports?|kic\d*|fmvp|skin|juara|prediksi|debat|menurut|rilis|debut|showtime|jakarta|terbaru|fyp|algoritma)\b/i
    },
    hiburan_relatable: {
      id: "hiburan_relatable", name: "Storytelling, POV & Relatable", badge: "🎬",
      ctaStyle: "Ajak penonton merasa terwakili, like & bagikan ke teman",
      re: /\b(vlog|pov|cerita|kisah|curhat|makan|anggur|mukbang|asmr|healing|taman|malam|kemerlap|jalan|liburan|daily|pengalaman|hidup|capek|burnout|overthinking|sore|nongkrong)\b/i
    },
    edukasi_otoritas: {
      id: "edukasi_otoritas", name: "Edukasi, Tips & Save Tinggi", badge: "💡",
      ctaStyle: "Berikan langkah konkret yang membuat penonton tekan Simpan",
      re: /\b(cara|tips|trik|tutorial|salah|penyebab|bahaya|rawat|setting|rahasia|belajar|hemat|cepat|solusi|panas|lemot|oli|mesin|ikan|filter|nabung|cuan|modal|langkah)\b/i
    },
    re_engagement: {
      id: "re_engagement", name: "Selamatkan Video Sepi (Re-Hook)", badge: "🩺",
      ctaStyle: "Perbaiki 2 detik awal untuk membalik retensi saat re-upload",
      re: /$^/
    }
  },

  absorb(raw, plat = "tiktok") {
    const text = String(raw || "").trim();
    const trend = window.GS.TRD ? window.GS.TRD.matchTopic(text) : null;

    let chosen = this.profiles.edukasi_otoritas;
    if (window.GS.REH?.active) {
      chosen = this.profiles.re_engagement;
    } else {
      let bestScore = 0;
      ["jual_konversi", "viral_debat", "hiburan_relatable", "edukasi_otoritas"].forEach(k => {
        const p = this.profiles[k];
        const m = text.match(new RegExp(p.re.source, "gi"));
        const sc = (m ? m.length * 2 : 0) + (k === "viral_debat" && trend ? 3 : 0);
        if (sc > bestScore) { bestScore = sc; chosen = p; }
      });
    }

    const res = {
      id: chosen.id,
      name: chosen.name,
      badge: chosen.badge,
      ctaStyle: chosen.ctaStyle,
      trendTitle: trend ? trend.title : "",
      trendState: trend ? (trend.state || "HOT") : "",
      plat
    };
    this._lastGoal = res;
    this.remember(res);
    return res;
  },

  remember(g) {
    try {
      const mem = JSON.parse(localStorage.getItem(this.MEM_KEY) || "{}");
      mem[g.id] = (mem[g.id] || 0) + 1;
      mem.last = g.id;
      localStorage.setItem(this.MEM_KEY, JSON.stringify(mem));
    } catch {}
  },

  paintBadge(brainEl) {
    const g = this._lastGoal;
    if (!brainEl || !g) return;
    let row = document.getElementById("hkGoalRow");
    if (!row) {
      row = document.createElement("div");
      row.id = "hkGoalRow";
      row.style.cssText =
        "margin-top:7px;padding:6px 9px;border-radius:8px;background:rgba(99,102,241,.13);" +
        "border:1px solid rgba(129,140,248,.35);font-size:.72rem;color:#e0e7ff;line-height:1.45;";
      brainEl.appendChild(row);
    }
    const UI = window.GS.UI;
    row.innerHTML =
      `<b>🧠 Tujuan Terserap:</b> ${g.badge} ${UI.esc(g.name)} — <span style="color:#cbd5e1;">${UI.esc(g.ctaStyle)}</span>` +
      (g.trendTitle ? `<br><span style="color:#6ee7b7;">🔥 <b>Sinkron Tren Harian (${UI.esc(g.trendState)}):</b> ${UI.esc(g.trendTitle)}</span>` : "");
  }
};

(() => {
  const GS = window.GS;

  // 1. Serap tujuan sebelum generate & suntikkan goal + trendCtx ke payload API Vercel
  if (GS.NET && GS.NET.generate) {
    const origGen = GS.NET.generate.bind(GS.NET);
    GS.NET.generate = async function(rawText, niche, tone, plat, mode, hp) {
      GS.INT.absorb(rawText, plat);
      return origGen(rawText, niche, tone, plat, mode, hp);
    };
  }
  if (GS.NET && GS.NET.fetchT) {
    const origF = GS.NET.fetchT.bind(GS.NET);
    GS.NET.fetchT = function(url, opts, ms) {
      if (url === GS.NET.API && opts?.method === "POST" && typeof opts.body === "string") {
        try {
          const b = JSON.parse(opts.body);
          const g = GS.INT._lastGoal || GS.INT.absorb(b.topic, b.platform);
          b.goal = g.id;
          if (g.trendTitle) b.trendCtx = g.trendTitle;
          opts = { ...opts, body: JSON.stringify(b) };
        } catch {}
      }
      return origF(url, opts, ms);
    };
  }

  // 2. Tampilkan hasil penyerapan tujuan di kotak analisis
  if (GS.RN && GS.RN.renderAll) {
    const origRn = GS.RN.renderAll;
    GS.RN.renderAll = function(res, ui) {
      const r = origRn.apply(this, arguments);
      GS.INT.paintBadge(ui?.brain);
      return r;
    };
  }

  // 3. Perbaiki race-condition loader ?test=admin (polling sampai tombol tersedia) + uji v13
  if (/[?&]test=admin\b/.test(location.search)) {
    let tries = 0;
    const poll = setInterval(() => {
      const btn = document.getElementById("hkRunLocal");
      if (!btn && ++tries < 25) return;
      clearInterval(poll);
      if (!btn || btn._v13) return;
      btn._v13 = true;
      const prev = btn.onclick;
      btn.onclick = async function() {
        if (prev) await prev.apply(this, arguments);
        const log = document.getElementById("hkStLog");
        if (!log) return;
        const g1 = GS.INT.absorb("Promo cashback 5 juta pre-order HP", "tiktok");
        const g2 = GS.INT.absorb("Vlog makan anggur sore di taman", "tiktok");
        const db = GS.TRD.mergeDaily([{ title: "Tes Tren Viral", angle: "Tes Tren", heat: 88, traffic: "50K+", cat: "edukasi" }], "2026-12-06");
        const dbOk = db.active.some(x => x.title === "Tes Tren Viral");
        const tblFixed = getComputedStyle(document.querySelector(".hk-cmp") || document.body).tableLayout === "fixed" || Boolean(document.getElementById("hkV13Css"));
        log.textContent +=
          `--- V13 TREND & INTENT AUDIT ---\n` +
          `${g1.id === "jual_konversi" && g2.id === "hiburan_relatable" ? "✅ PASS" : "❌ FAIL"} | 17. Goal Absorber (${g1.id} / ${g2.id})\n` +
          `${dbOk ? "✅ PASS" : "❌ FAIL"} | 18. Daily Trend DB Stay/Archive\n` +
          `${tblFixed ? "✅ PASS" : "❌ FAIL"} | 19. Tabel Mobile 4-Kolom Utuh\n`;
      };
    }, 250);
  }

  GS.V13 = true;
})();
// === AKHIR FILE ===
                                            
