window.HOOK_DB = {
  powerWords: [
    "stop","jangan","rahasia","salah","fatal","ternyata","pantesan","terbukti",
    "gratis","rugi","bocoran","detik","menit","persen","khusus","fakta","jarang",
    "wajib","gagal","ampuh","simpel","cepat","viral","bocor","peringatan"
  ],

  analyzeTopic(raw, chosenNiche) {
    const clean = (raw || "").trim().replace(/\s+/g, " ");
    const parts = clean.split(/[!?.]+/).map(s => s.trim()).filter(Boolean);
    const main = parts[0] || clean;
    const low = main.toLowerCase();

    let problem = "hasil belum maksimal";
    let subject = main;
    if (/\btapi\b|\bnamun\b|\bpadahal\b/i.test(main)) {
      const sp = main.split(/\btapi\b|\bnamun\b|\bpadahal\b/i);
      subject = sp[0].trim();
      problem = (sp[1] || problem).trim();
    } else if (/sepi|saingan|panas|lemot|gagal|rugi|rusak|boncos|mentok|susah/i.test(low)) {
      problem = main;
    }

    let autoNiche = chosenNiche;
    if (chosenNiche === "umum") {
      if (/jualan|dagang|warung|nasi|kuliner|bisnis|produk|pembeli|omzet|saingan|shopee|tiktok shop/i.test(low)) autoNiche = "jualan";
      else if (/game|rank|hero|mabar|fps|clutch|hok|mlbb|ff/i.test(low)) autoNiche = "gaming";
      else if (/cara|tips|trik|tutorial|belajar|hp|oli|motor|ikan|akuarium|coding/i.test(low)) autoNiche = "edukasi";
    }

    const audienceMap = {
      jualan: "Pemilik usaha, UMKM & kreator jualan",
      edukasi: "Penonton pencari solusi cepat & praktis",
      gaming: "Gamer kompetitif & penikmat highlight",
      cerita: "Audiens umum pencari kisah relatable",
      umum: "Pengguna TikTok/Reels/Shorts umum"
    };

    const emotion = /saingan|sepi|rugi|gagal|panas|rusak|salah/i.test(low)
      ? "Takut Rugi & Ingin Solusi Cepat (Loss Aversion)"
      : "Penasaran & Ingin Hasil Instan (Curiosity)";

    return {
      raw: clean,
      subject: subject.replace(/^(cara|tips|trik)\s+/i, "").trim() || main,
      problem,
      niche: autoNiche,
      audience: audienceMap[autoNiche] || audienceMap.umum,
      emotion
    };
  },

  scoreHook(text, rate) {
    const clean = (text || "").trim();
    const words = clean.split(/\s+/).filter(Boolean);
    const sec = +(words.length / (2.55 * (rate || 1.1))).toFixed(1);
    const low = clean.toLowerCase();

    let score = 62;
    this.powerWords.forEach(w => { if (low.includes(w)) score += 5; });
    if (/[?!]/.test(clean)) score += 6;
    if (/\d+/.test(clean)) score += 6;
    if (sec >= 2.0 && sec <= 4.3) score += 10;
    else if (sec > 5.5) score -= 14;
    score = Math.max(40, Math.min(99, score));

    let cls = "ok", label = `~${sec} dtk • Ideal`;
    if (sec < 1.8) { cls = "warn"; label = `~${sec} dtk • Singkat`; }
    else if (sec > 4.3 && sec <= 5.5) { cls = "warn"; label = `~${sec} dtk • Agak panjang`; }
    else if (sec > 5.5) { cls = "bad"; label = `~${sec} dtk • Pangkas!`; }

    return { score, sec, cls, label };
  },

  normalizeTTS(str) {
    return (str || "")
      .replace(/\bHP\b/g, "hape")
      .replace(/\bFYP\b/gi, "ef wai pi")
      .replace(/\bUMKM\b/gi, "u em ka em")
      .replace(/\bCTA\b/gi, "ce te a")
      .replace(/\bAI\b/g, "e ai")
      .replace(/\bCOD\b/gi, "ce o de")
      .replace(/\bgak\b|\bga\b/gi, "nggak")
      .replace(/(\d+)\s*%/g, "$1 persen")
      .replace(/[—–]/g, ", ")
      .replace(/[#*_`]/g, "");
  },

  visuals: {
    jualan: "Tunjukkan kondisi ramai vs sepi atau close-up produk 1 detik pertama + teks kontras di tengah.",
    edukasi: "Mulai dengan gestur menunjuk teks poin inti + sound effect 'whoosh' tipis.",
    gaming: "Potong tepat 1 detik sebelum momen krusial, beri freeze-frame saat kalimat pertama keluar.",
    cerita: "Eye-contact jarak dekat tanpa salam 'halo guys', langsung ucapkan kalimat pertama.",
    umum: "Tampilkan 3 kata kunci besar berwarna kuning/putih di tengah layar pada detik ke-1."
  },

  buildLocalPack(info, tone, webFact) {
    const s = info.subject;
    const p = info.problem;
    const vis = this.visuals[info.niche] || this.visuals.umum;
    const t = tone || "santai";

    const sets = [
      {
        label: "1. Kontradiksi (Pattern Interrupt)",
        intonation: "Tekankan kata pertama dengan nada tegas, jeda 0,3 detik sebelum lanjut.",
        text: t === "tegas"
          ? `Stop salahkan pasar soal ${s}! Masalah sebenarnya bukan karena ${p}, tapi strategimu yang belum beda.`
          : t === "misterius"
          ? `Aneh gak sih, sama-sama main di ${s} dan menghadapi ${p}, tapi kenapa ada satu yang tetap rame?`
          : `Stop mikir ${s} bakal kalah cuma gara-gara ${p}! Jujur, justru ini celah paling gampang buat menang.`
      },
      {
        label: "2. Rahasia (Curiosity Gap)",
        intonation: "Mulai sedikit pelan seperti membocorkan rahasia, naikkan intonasi di kata terakhir.",
        text: t === "tegas"
          ? `Ada 1 trik di balik ${s} yang sengaja gak dibocorin pemain lama saat menghadapi ${p}. Catat ini.`
          : t === "misterius"
          ? `Di balik ${s} yang kelihatan biasa aja, ada satu detail kecil yang bikin ${p} langsung gak ngefek.`
          : `Sstt, jarang ada yang mau spill trik ${s} ini—padahal ampuh banget buat ngakalin ${p}!`
      },
      {
        label: "3. Kesalahan Fatal (Loss Aversion)",
        intonation: "Tempo agak cepat dengan nada mengingatkan agar penonton berhenti scroll.",
        text: t === "tegas"
          ? `90 persen orang di ${s} langsung mentok saat kena ${p} karena masih ngelakuin kesalahan fatal ini.`
          : t === "misterius"
          ? `Hati-hati, satu kebiasaan kecil soal ${s} ini kelihatan sepele tapi bikin ${p} makin parah.`
          : `Pantesan ${s} kamu susah naik pas kena ${p}... coba cek, jangan-jangan masih ngelakuin salah ini!`
      },
      {
        label: "4. Bukti & Solusi Cepat (Specificity)",
        intonation: "Ucapkan angka atau langkah dengan artikulasi jelas agar terdengar meyakinkan.",
        text: t === "tegas"
          ? `Cukup ubah 3 langkah ini di ${s}, masalah ${p} bisa langsung kamu atasi tanpa perang harga.`
          : t === "misterius"
          ? `Cuma ganti satu hal kecil di ${s}, dan hasilnya saat menghadapi ${p} langsung beda jauh.`
          : `Cuma butuh 30 detik buat ubah cara kamu jalanin ${s} biar gak keteteran lagi sama ${p}.`
      },
      {
        label: "5. Call-Out Personal (Direct Target)",
        intonation: "Tatap lensa seperti ngobrol 1-on-1 dengan teman dekat.",
        text: t === "tegas"
          ? `Khusus kamu yang lagi berjuang di ${s} dan pusing sama ${p}, wajib simak 3 poin ini sampai habis.`
          : t === "misterius"
          ? `Jujur aja, kamu lagi capek banget ngurusin ${s} gara-gara ${p}, kan? Coba dengerin ini bentar.`
          : `Buat kamu yang lagi pusing soal ${s} karena ${p}, jangan di-scroll dulu—ini bakal nyelametin usahamu.`
      }
    ];

    const tagBase = s.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/).slice(0, 2).map(w => "#" + w).join(" ");
    return sets.map(item => ({
      ...item,
      visual: vis,
      script:
        `[HOOK 0-3 DTK]\n${item.text}\n\n` +
        `[JEMBATAN 3-7 DTK]\nBanyak orang fokus ikut-ikutan, padahal kunci menang di ${s} itu ada di pembeda yang langsung terasa.\n\n` +
        `[ISI 3 POIN UTAMA]\n1. Fokus pada 1 keunggulan unik (rasa/kualitas/kecepatan) yang sulit ditiru.\n` +
        `2. Perbaiki tampilan visual & kemasan/presentasi agar langsung menarik mata.\n` +
        `3. Beri penawaran pancingan atau bonus kecil yang bikin orang ingat dan balik lagi.` +
        (webFact ? `\n• Catatan Riset: ${webFact}` : "") +
        `\n\n[CTA PENUTUP]\nSimpan video ini biar gak lupa, dan tulis di komentar: tantangan terbesarmu di ${s} sekarang apa?\n\n` +
        `Hashtag: ${tagBase} #tips${info.niche} #kontenkreator #fypindonesia`
    }));
  }
};
