window.HOOK_DB = {
  stopWords: new Set([
    "cara","jadi","kaya","gimana","bagaimana","kenapa","mengapa","biar","agar","supaya",
    "yang","dengan","untuk","dari","pada","atau","tapi","namun","karena","kalau","jika",
    "bisa","harus","wajib","orang","kita","kamu","saya","buat","bikin","soal","tentang","lebih"
  ]),

  powerWords: [
    "stop","jangan","rahasia","salah","fatal","ternyata","pantesan","terbukti","gratis",
    "rugi","bocoran","detik","menit","persen","khusus","fakta","jarang","wajib","gagal",
    "ampuh","simpel","cepat","viral","bocor","peringatan","jebakan","celah","trik"
  ],

  domains: [
    {
      id: "kuliner_umkm", niche: "jualan",
      kw: /nasi|uduk|warung|kuliner|makanan|minuman|kopi|jualan|dagang|gerobak|toko|saingan|pembeli|omzet|umkm|sepi/i,
      audience: "Pelaku UMKM, pedagang & pemilik usaha lokal",
      pain: "kalah saing, perang harga, dan pembeli sepi",
      angle: "Pembeda rasa, visual display, dan pancingan repeat order tanpa banting harga",
      visual: "Close-up produk mengepul/siap saji di detik ke-1 + teks 3 kata kontras di tengah.",
      points: [
        "Buat 1 ciri khas menu/topping yang bikin pembeli langsung ingat.",
        "Ubah tampilan display & pencahayaan agar terlihat menggoda dari jauh.",
        "Pasang paket pancingan atau bonus kecil supaya pembeli balik lagi."
      ]
    },
    {
      id: "keuangan_cuan", niche: "edukasi",
      kw: /kaya|uang|duit|cuan|gaji|nabung|invest|saham|modal|utang|penghasilan|sampingan|kaya raya|sukses|bisnis online/i,
      audience: "Pekerja, anak muda & pemburu penghasilan tambahan",
      pain: "kerja keras tapi tabungan stagnan & bingung mulai dari mana",
      angle: "Pola pikir aset, skill bernilai tinggi, dan kebocoran finansial harian",
      visual: "Mulai dengan teks angka besar di layar + ekspresi serius menatap kamera.",
      points: [
        "Tutup 3 kebocoran pengeluaran kecil yang menggerus gaji tiap bulan.",
        "Bangun 1 skill digital/jualan yang bisa menghasilkan di luar jam kerja.",
        "Putar hasil awal untuk aset produktif, bukan menaikkan gaya hidup."
      ]
    },
    {
      id: "affiliate_produk", niche: "jualan",
      kw: /affiliate|shopee|tiktok shop|keranjang|review|unboxing|skincare|baju|sepatu|gadget|murah|rekomendasi|racun/i,
      audience: "Calon pembeli online yang butuh bukti sebelum checkout",
      pain: "takut zonk beli barang online yang tidak sesuai ekspektasi",
      angle: "Uji pemakaian nyata (before-after) & jujur soal plus-minusnya",
      visual: "Tunjukkan momen tes produk langsung di detik ke-1 tanpa intro salam.",
      points: [
        "Tunjukkan bukti fungsi terkuat produk dalam 5 detik pertama.",
        "Sebutkan 1 kekurangan jujur agar penonton langsung percaya.",
        "Jelaskan siapa yang paling cocok pakai produk ini biar langsung checkout."
      ]
    },
    {
      id: "tech_hp", niche: "edukasi",
      kw: /hp|android|iphone|samsung|baterai|panas|lemot|lag|kamera|memori|ram|aplikasi|ai|website|coding|laptop/i,
      audience: "Pengguna smartphone & pencari tips teknologi praktis",
      pain: "perangkat cepat panas, lemot, atau fitur tersembunyi belum optimal",
      angle: "Setting tersembunyi 10 detik yang langsung terasa efeknya",
      visual: "Rekam layar langsung masuk menu Settings + lingkaran merah di tombol target.",
      points: [
        "Matikan proses latar belakang yang diam-diam menyedot RAM dan baterai.",
        "Aktifkan pengaturan performa/jaringan tersembunyi di menu sistem.",
        "Lakukan pembersihan cache berkala tanpa menghapus data penting."
      ]
    },
    {
      id: "otomotif", niche: "edukasi",
      kw: /motor|mobil|oli|vario|beat|nmax|mesin|servis|velg|ban|bensin|irit|cvt|knalpot|rem/i,
      audience: "Pengendara harian & penghobi perawatan motor/mobil",
      pain: "mesin cepat aus, boros BBM, dan boncos biaya bengkel",
      angle: "Kebiasaan kecil yang menghemat biaya servis jutaan rupiah",
      visual: "Tunjukkan komponen motor/oli dari dekat + efek suara klik/whoosh.",
      points: [
        "Cek spesifikasi standar pabrikan sebelum ganti komponen atau oli.",
        "Perhatikan tanda suara/getaran awal sebelum kerusakan merembet.",
        "Buat jadwal perawatan rutin sederhana agar tarikan tetap enteng."
      ]
    },
    {
      id: "gaming", niche: "gaming",
      kw: /game|rank|mabar|push|hero|build|combo|fps|clutch|hok|mlbb|ff|pubg|valorant|esport|winrate/i,
      audience: "Gamer kompetitif & penikmat highlight gameplay",
      pain: "stuck rank, lose streak, dan salah rotasi atau build",
      angle: "Trik mikro/makro 1 detik yang jarang dipakai pemain publik",
      visual: "Mulai tepat 1 detik sebelum momen clutch/elim, freeze-frame saat hook masuk.",
      points: [
        "Perhatikan posisi dan timing rotasi sebelum war besar dimulai.",
        "Sesuaikan susunan item counter dengan musuh terkuat, jangan asal copy.",
        "Manfaatkan celah cooldown musuh untuk mengunci objektif utama."
      ]
    },
    {
      id: "hobi_aquarium", niche: "edukasi",
      kw: /ikan|koki|aquarium|akuarium|filter|air|pakan|tanaman|kucing|burung|peliharaan|kolam/i,
      audience: "Penghobi ikan hias, akuarium & hewan peliharaan",
      pain: "air cepat keruh, ikan stres/sakit, dan pertumbuhan lambat",
      angle: "Rahasia kestabilan ekosistem dan rutinitas perawatan anti-ribet",
      visual: "Shot jernih gerakan ikan/akuarium dari dekat + teks poin utama besar.",
      points: [
        "Jaga kualitas filtrasi biologis agar amonia tidak bikin stres.",
        "Atur porsi pakan berprotein tinggi secukupnya, jangan sampai mengendap.",
        "Ganti air berkala sebagian agar parameter suhu dan pH tetap stabil."
      ]
    },
    {
      id: "konten_kreator", niche: "edukasi",
      kw: /fyp|views|konten|tiktok|reels|shorts|youtube|edit|capcut|hook|algoritma|kreator|followers|viral/i,
      audience: "Konten kreator pemula & pemilik akun bisnis",
      pain: "video mentok di 200 views dan penonton langsung scroll",
      angle: "Psikologi retensi 3 detik pertama & ritme editing cepat",
      visual: "Tampilkan grafik retensi naik atau perbandingan video sepi vs rame.",
      points: [
        "Buang intro basa-basi, langsung lempar konflik di 2 detik pertama.",
        "Ganti sudut visual atau teks layar setiap 3 detik agar mata tetap aktif.",
        "Tutup dengan pertanyaan spesifik yang memancing komentar pro-kontra."
      ]
    },
    {
      id: "motivasi_hidup", niche: "cerita",
      kw: /hidup|mental|sukses|disiplin|malas|fokus|kerja|karir|nikah|pasangan|hubungan|capek|burnout|overthinking/i,
      audience: "Dewasa muda pencari sudut pandang tajam & relatable",
      pain: "merasa jalan di tempat, overthinking, dan kehilangan arah",
      angle: "Realita pahit yang menampar lembut tapi langsung membangkitkan aksi",
      visual: "Eye-contact tenang jarak dekat dengan pencahayaan kontras dramatis.",
      points: [
        "Berhenti menunggu mood sempurna; mulai dari target terkecil 10 menit.",
        "Potong distraksi lingkungan yang pelan-pelan menghabiskan energimu.",
        "Evaluasi progres mingguan, bukan membandingkan hidup dengan orang lain."
      ]
    }
  ],

  platforms: {
    tiktok: { name: "TikTok FYP", style: "tempo cepat, punchy, langsung potong ke konflik, bahasa percakapan harian" },
    reels: { name: "IG Reels", style: "relatable, estetik, bernilai tinggi agar mudah di-save dan dibagikan ke Story" },
    shorts: { name: "YT Shorts", style: "penuh rasa ingin tahu (curiosity loop) dan fakta padat untuk retensi 100%" },
    shopee: { name: "Shopee Video", style: "soft-selling natural, fokus solusi masalah dan bukti nyata tanpa terkesan hard-sell" }
  },

  detectIntent(raw) {
    const low = (raw || "").toLowerCase();
    if (/^(cara|gimana|bagaimana|kenapa|mengapa|apa|tips|trik)\b|\?/.test(low)) return "pertanyaan_solusi";
    if (/sepi|saingan|gagal|rugi|rusak|panas|lemot|stuck|mentok|susah|boncos|salah/i.test(low)) return "masalah_urgensi";
    if (/jual|produk|promo|diskon|review|rekomendasi|order|beli/i.test(low)) return "promosi_konversi";
    return "wawasan_viral";
  },

  extractKeywords(text) {
    return (text || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/)
      .filter(w => w.length >= 4 && !this.stopWords.has(w));
  },

  isRelevantFact(topic, title, snippet) {
    const kws = this.extractKeywords(topic);
    if (!kws.length) return false;
    const hay = `${title} ${snippet}`.toLowerCase();
    const hits = kws.filter(k => hay.includes(k)).length;
    return hits >= 1 && !/bahasa gaul|daftar|kecamatan|kelurahan|disambiguasi/i.test(title);
  },

  analyzeTopic(raw, chosenNiche, platform = "tiktok") {
    const clean = (raw || "").trim().replace(/\s+/g, " ");
    const low = clean.toLowerCase();
    const intent = this.detectIntent(clean);

    let matched = this.domains.find(d => d.kw.test(low));
    const niche = chosenNiche !== "umum" ? chosenNiche : (matched ? matched.niche : "edukasi");

    // Ekstrak inti subjek yang bersih agar tidak terdengar kaku
    let core = clean
      .replace(/^(cara|gimana cara|bagaimana cara|tips|trik|tutorial|solusi)\s+/i, "")
      .replace(/\?+$/, "").trim();
    if (core.length > 48) core = core.split(/[,.!?]/)[0].trim();

    const emotionMap = {
      pertanyaan_solusi: "Penasaran & Ingin Jawaban Praktis (Curiosity)",
      masalah_urgensi: "Takut Rugi & Butuh Jalan Keluar Cepat (Loss Aversion)",
      promosi_konversi: "Butuh Bukti Nyata & Takut Salah Pilih (Social Proof)",
      wawasan_viral: "Ingin Tahu Sudut Pandang Baru (Pattern Interrupt)"
    };

    return {
      raw: clean,
      subject: core || clean,
      intent,
      domain: matched || null,
      problem: matched ? matched.pain : "hasil yang masih jalan di tempat",
      niche,
      platform: this.platforms[platform] || this.platforms.tiktok,
      audience: matched ? matched.audience : "Penonton media sosial pencari solusi cepat",
      emotion: emotionMap[intent],
      angle: matched ? matched.angle : "Pembeda nyata yang langsung terasa sejak detik pertama"
    };
  },

  scoreHook(text, rate) {
    const clean = (text || "").trim();
    const words = clean.split(/\s+/).filter(Boolean);
    const sec = +(words.length / (2.65 * (rate || 1.1))).toFixed(1);
    const low = clean.toLowerCase();

    let score = 64;
    this.powerWords.forEach(w => { if (low.includes(w)) score += 5; });
    if (/[?!]/.test(clean)) score += 6;
    if (/\d+/.test(clean)) score += 6;
    if (sec >= 2.0 && sec <= 4.3) score += 12;
    else if (sec > 5.2) score -= 14;
    score = Math.max(42, Math.min(99, score));

    let cls = "ok", label = `~${sec} dtk • Ideal`;
    if (sec < 1.8) { cls = "warn"; label = `~${sec} dtk • Singkat`; }
    else if (sec > 4.3 && sec <= 5.2) { cls = "warn"; label = `~${sec} dtk • Agak panjang`; }
    else if (sec > 5.2) { cls = "bad"; label = `~${sec} dtk • Pangkas!`; }
    return { score, sec, cls, label };
  },

  normalizeTTS(str) {
    return (str || "")
      .replace(/\bHP\b/g, "hape").replace(/\bFYP\b/gi, "ef wai pi")
      .replace(/\bUMKM\b/g, "u em ka em").replace(/\bCTA\b/g, "ce te a")
      .replace(/\bAI\b/g, "e ai").replace(/\bSRT\b/g, "es er te")
      .replace(/\bgak\b|\bga\b/gi, "nggak").replace(/(\d+)\s*%/g, "$1 persen")
      .replace(/[—–]/g, ", ").replace(/[#*_`]/g, "");
  },

  buildSRT(text, rate = 1.1) {
    const words = (text || "").trim().split(/\s+/).filter(Boolean);
    const chunks = [];
    for (let i = 0; i < words.length; i += 3) chunks.push(words.slice(i, i + 3).join(" "));
    const fmt = s => {
      const ms = Math.floor((s % 1) * 1000);
      const sec = Math.floor(s) % 60;
      const min = Math.floor(s / 60) % 60;
      return `00:${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
    };
    let cur = 0;
    return chunks.map((line, idx) => {
      const dur = Math.max(0.45, line.split(" ").length / (2.65 * rate));
      const block = `${idx + 1}\n${fmt(cur)} --> ${fmt(cur + dur)}\n${line.toUpperCase()}`;
      cur += dur;
      return block;
    }).join("\n\n");
  },

  buildLocalPack(info, tone, webFact) {
    const s = info.subject;
    const vis = info.domain?.visual || "Tampilkan 3 kata kunci besar berwarna kontras di detik ke-1.";
    const pts = info.domain?.points || [
      `Pahami akar masalah terbesar di ${s} sebelum mengambil tindakan.`,
      "Gunakan satu pembeda paling jelas yang langsung terasa manfaatnya.",
      "Terapkan secara konsisten minimal 7 hari lalu evaluasi hasilnya."
    ];
    const isAsk = info.intent === "pertanyaan_solusi";

    const sets = [
      {
        label: "1. Kontradiksi (Pattern Interrupt)",
        intonation: "Tekankan kata pertama dengan nada tegas, jeda 0,3 detik.",
        text: isAsk
          ? `Stop pakai cara lama soal ${s}! Justru kebiasaan itu yang bikin hasilnya melambat.`
          : `Banyak yang salah kaprah soal ${s}. Fakta sebenarnya justru kebalikan dari yang kamu kira.`
      },
      {
        label: "2. Rahasia (Curiosity Gap)",
        intonation: "Mulai agak pelan seperti membocorkan trik, naikkan energi di akhir.",
        text: `Jarang ada yang mau bahas trik ${s} ini, padahal satu langkah ini paling ngefek.`
      },
      {
        label: "3. Kesalahan Fatal (Loss Aversion)",
        intonation: "Tempo cepat dengan nada mengingatkan agar penonton berhenti scroll.",
        text: `90 persen orang gagal di ${s} bukan karena kurang usaha, tapi karena 1 kesalahan ini.`
      },
      {
        label: "4. Bukti & Solusi Cepat (Specificity)",
        intonation: "Ucapkan angka dengan jelas untuk membangun kepercayaan instan.",
        text: `Cuma butuh 3 langkah simpel buat beresin ${s} tanpa ribet. Catat poin nomor dua!`
      },
      {
        label: "5. Call-Out Personal (Direct Target)",
        intonation: "Tatap lensa langsung seolah bicara ke satu teman dekat.",
        text: `Khusus kamu yang masih pusing soal ${s}, jangan scroll dulu—ini jalan keluar paling masuk akal.`
      }
    ];

    const tag = this.extractKeywords(s).slice(0, 2).map(w => "#" + w).join(" ");
    return sets.map(item => ({
      ...item,
      visual: vis,
      by: "Smart KB Lokal",
      script:
        `[HOOK 0-3 DTK • ${info.platform.name}]\n${item.text}\n\n` +
        `[JEMBATAN]\nKebanyakan orang fokus hal yang salah, padahal kuncinya ada di ${info.angle.toLowerCase()}.\n\n` +
        `[ISI 3 POIN UTAMA]\n1. ${pts[0]}\n2. ${pts[1]}\n3. ${pts[2]}` +
        (webFact ? `\n• Fakta Pendukung: ${webFact}` : "") +
        `\n\n[CTA PENUTUP]\nSimpan dulu biar gak lupa, lalu tulis di komentar poin mana yang paling relate!\n\n` +
        `Hashtag: ${tag} #${info.niche} #kontenkreator #fypindonesia`
    }));
  }
};
