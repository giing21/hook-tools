window.GS = window.GS || {};
if (window.GS.OPT && !window.GS.OPT.syncRisk) window.GS.OPT.syncRisk = () => {};

window.GS.CTX = {
  SAMPLE_EVENT:
    "Ours to Take! 🏆\n\n⏳ Almost showtime. The world's highest stage — #KIC2026 — kicks off, and with it, the #KIC2025 FMVP Exclusive Skin makes its debut. 🔥\n\nWho will climb to the peak and claim the ultimate glory?\nDec 26, Jakarta — the answer is waiting. 👑\n#shineHoK #2026HoK #HonorofKings #HoKEsports",

  upgradeInput() {
    const old = document.getElementById("topicInput");
    if (!old) return null;
    let ta = old;
    if (old.tagName !== "TEXTAREA") {
      ta = document.createElement("textarea");
      ta.id = "topicInput";
      ta.rows = 3;
      ta.maxLength = 1200;
      ta.value = old.value || "";
      ta.placeholder = "Tulis topik singkat ATAU tempel teks/pengumuman lengkap (Inggris/Indonesia) untuk dibuat 5 variasi...";
      ta.style.cssText = "min-height:82px;resize:vertical;line-height:1.45;";
      old.replaceWith(ta);
    } else {
      ta.maxLength = 1200;
    }

    const lbl = document.querySelector('label[for="topicInput"]');
    if (lbl) lbl.innerHTML = '1. Topik / Tempel Konteks Lengkap <small id="hkCharCnt">(0/1200 • Support multi-baris &amp; Inggris/ID)</small>';

    const updateCnt = () => {
      const c = document.getElementById("hkCharCnt");
      if (c) c.textContent = `(${ta.value.length}/1200 • ${this.isLong(ta.value) ? "Mode Variasi Konteks" : "Mode Hook Cepat"})`;
    };
    ta.addEventListener("input", updateCnt);
    updateCnt();

    // Tambah chip uji cepat konteks event di baris quickChips
    const chips = document.getElementById("quickChips");
    if (chips && !document.getElementById("hkChipCtx")) {
      const b = document.createElement("button");
      b.type = "button";
      b.id = "hkChipCtx";
      b.className = "hk-chip";
      b.style.cssText = "border-color:rgba(34,211,238,.5);color:#67e8f9;";
      b.textContent = "🏆 Contoh Event #KIC2026";
      b.dataset.t = this.SAMPLE_EVENT;
      chips.prepend(b);
    }
    return ta;
  },

  isLong(raw) {
    const t = String(raw || "").trim();
    const tags = (t.match(/#[a-zA-Z0-9_]+/g) || []).length;
    return t.length > 75 || t.includes("\n") || tags >= 2;
  },

  parse(raw) {
    const text = String(raw || "").trim();
    const hashtags = Array.from(new Set(text.match(/#[a-zA-Z0-9_]+/g) || []));
    const lines = text.split(/\n+/).map(l => l.trim()).filter(Boolean);
    const bodyLines = lines.filter(l => !/^(#[a-zA-Z0-9_]+\s*)+$/.test(l));
    const cleanBody = bodyLines.join(" ").replace(/\s+/g, " ").trim();

    const dateM = cleanBody.match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)\s+\d{1,2}(?:[,\s]+[A-Z][a-zA-Z]+)?/i);
    const dateLoc = dateM ? dateM[0].trim() : "";

    const hiM = cleanBody.match(/([#a-zA-Z0-9]+\s+)?(?:FMVP\s+Exclusive\s+Skin|Exclusive\s+Skin|Free\s+Skin|Limited\s+Skin|New\s+Hero|Prize\s+Pool|Grand\s+Final|Playoffs|Collab[a-z]*|Giveaway|Promo\s+[a-zA-Z0-9]+)/i);
    const highlight = hiM ? hiM[0].trim() : "";

    const eventTag = hashtags.find(h => /\d{4}/.test(h)) || hashtags[0] || "";
    let brand = "";
    if (/honor\s*of\s*kings|hok/i.test(text)) brand = "Honor of Kings";
    else if (/mlbb|mobile\s*legends/i.test(text)) brand = "Mobile Legends";
    else if (/samsung|galaxy/i.test(text)) brand = "Samsung Galaxy";

    const headline = (bodyLines[0] || cleanBody).replace(/[^\p{L}\p{N}\s#!?'-]/gu, "").trim().slice(0, 48);
    const subject = [eventTag, brand, dateLoc ? `(${dateLoc})` : ""].filter(Boolean).join(" ").trim() || headline || cleanBody.slice(0, 42);

    return {
      isContext: this.isLong(text),
      raw: text,
      cleanBody,
      headline,
      subject,
      eventTag,
      highlight,
      dateLoc,
      brand,
      hashtags
    };
  },

  contextPack(p, info) {
    const ev = p.eventTag || p.headline || "event besar ini";
    const hi = p.highlight || "kejutan eksklusifnya";
    const dl = p.dateLoc || "segera hadir";
    const br = p.brand ? ` ${p.brand}` : "";
    const tagStr = (p.hashtags.length ? p.hashtags : window.GS.KB.tags(info)).slice(0, 10).join(" ");
    const vis = info.domain?.vis || "Buka dengan klip trailer/poster HD paling epik + teks tanggal besar di detik ke-1.";

    const list = [
      {
        label: "1. Hype & Countdown",
        intonation: "Energi tinggi sejak kata pertama, tekan nama event dan tanggal.",
        text: `Waktunya tiba! Panggung dunia ${ev} resmi dimulai ${dl}, siap jadi saksi?`,
        cap: `Waktunya tiba! 🏆 Panggung tertinggi${br} — ${ev} — resmi dimulai dan bakal jadi sejarah baru.\n\nBukan cuma duel tim terbaik dunia, ${hi} juga siap melakukan debut perdananya! 🔥\n\nCatat tanggalnya: ${dl}. Siapa yang bakal naik ke puncak tahta? 👑\n\n${tagStr}`
      },
      {
        label: "2. Spotlight Item Eksklusif",
        intonation: "Fokus penuh penasaran pada item/skin utama di awal kalimat.",
        text: `Bukan cuma turnamen—debut ${hi} akhirnya rilis bareng ${ev}!`,
        cap: `Yang paling ditunggu akhirnya tiba! 🔥 Bersamaan dengan dimulainya ${ev}, ${hi} resmi melakukan debutnya di panggung utama${br}.\n\nTandai kalendermu sekarang untuk ${dl} dan jangan sampai ketinggalan momen perdananya! 🏆\n\nMenurut kamu, sekeren apa tampilan ${hi} nanti? Tulis di komentar! 👇\n\n${tagStr}`
      },
      {
        label: "3. Pride Lokasi & Momen",
        intonation: "Nada bangga dan mantap saat menyebut lokasi/tanggal.",
        text: `Resmi di ${dl}! Panggung terbesar ${ev}${br} siap mengguncang semua mata!`,
        cap: `Mata dunia tertuju ke ${dl}! 👑 Panggung tertinggi ${ev} resmi dibuka dengan pertarungan memperebutkan kejayaan tertinggi${br}.\n\nDitambah lagi debut spesial ${hi} yang bikin atmosfer makin panas! 🔥\n\nSiap dukung tim jagoanmu langsung atau nobar bareng? Komen di bawah! 🏆\n\n${tagStr}`
      },
      {
        label: "4. Pancingan Debat Komunitas",
        intonation: "Nada bertanya menantang untuk memancing komentar prediksi.",
        text: `Menurutmu siapa yang bakal rebut trofi ${ev} di ${dl}?`,
        cap: `Ours to Take! 🏆 Pertanyaan terbesar jelang ${ev}: siapa yang bakal mendaki puncak dan mengklaim tahta juara di ${dl}?\n\nSelain perebutan gelar paling bergengsi${br}, kita juga bakal disuguhi debut ${hi}! 🔥\n\nTulis prediksi tim juaramu sekarang di kolom komentar—kita lihat siapa yang paling akurat! 👑\n\n${tagStr}`
      },
      {
        label: "5. Call-Out Target Fans",
        intonation: "Tatap lensa seperti mengajak sesama pemain/fans langsung.",
        text: `Khusus fans${br}, jangan skip—${ev} plus ${hi} sudah di depan mata!`,
        cap: `Khusus buat kamu para pecinta${br}, hampir waktunya showtime! ⏳\n\n${ev} siap dibuka dengan panggung paling megah, lengkap dengan debut ${hi} yang gak boleh dilewatkan. 🔥\n\nJawabannya menanti di ${dl}. Simpan postingan ini biar gak ketinggalan jadwalnya! 👑\n\n${tagStr}`
      }
    ];

    return list.map(it => ({
      label: it.label,
      text: it.text,
      intonation: it.intonation,
      visual: vis,
      hashtags: p.hashtags,
      script: `[HOOK 0-3 DTK • ${info.platform.name}]\n${it.text}\n\n[VARIASI CAPTION SIAP POSTING]\n${it.cap}`
    }));
  }
};
// === AKHIR FILE ===
