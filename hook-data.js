window.HOOK_DB = {
  stopWords: new Set([
    "cara","jadi","kaya","gimana","bagaimana","kenapa","mengapa","biar","agar","supaya",
    "yang","dengan","untuk","dari","pada","atau","tapi","namun","karena","kalau","jika",
    "bisa","harus","wajib","orang","kita","kamu","saya","buat","bikin","soal","tentang","lebih","ini","itu"
  ]),

  // Kosakata pemicu emosi, rasa, urgensi & retensi bahasa Indonesia natural
  powerLexicon: [
    "stop","jangan","rahasia","salah","fatal","ternyata","pantesan","terbukti","gratis","rugi",
    "bocoran","detik","menit","persen","khusus","fakta","jarang","wajib","gagal","ampuh","simpel",
    "cepat","viral","bocor","jebakan","celah","trik","pov","jujur","asli","serius","nagih","parah",
    "seger","renyah","ngiler","healing","estetik","aesthetic","murah","spill","kirain","auto","nangis",
    "kaget","mindblown","gila","cuan","rame","laris","zonk","worth","racun","hemat","anti"
  ],

  curiosityLexicon: [
    "ternyata","padahal","rahasia","jujur","kirain","baru sadar","jarang","siapa sangka",
    "cuma","tanpa","sebelum","alasannya","begini","catat","tunggu","lihat","dengerin","jangan skip"
  ],

  domains: [
    {
      id: "vlog_kuliner", niche: "cerita", allowWiki: false, vibe: "sensory_vlog",
      kw: /(vlog|piknik|taman|sore|healing|pov|daily).*(makan|anggur|buah|jajan|minum|kopi|kuliner|es|bakso|mie|seblak|cemilan)|(makan|anggur|buah|jajan|kuliner|mukbang).*(vlog|taman|piknik|sore|healing|pantai|cafe)/i,
      audience: "Penikmat daily vlog, konten healing & pecinta jajan santai",
      pain: "butuh tontonan adem, relatable, dan bikin ngiler seketika",
      angle: "Sensasi rasa + suasana santai (ASMR/POV) yang bikin penonton ikut merasakan",
      visual: "Close-up gigitan/buah segar di detik ke-1 + suara renyah asli (ASMR) sebelum musik masuk.",
      tags: ["#dailyvlog","#foodvlog","#healingmurah","#povtiktok","#asmrmakan","#kulinerindonesia"],
      points: [
        "Rekam suara asli (angin taman + renyah gigitan pertama) 2 detik pertama biar terasa nyata.",
        "Ceritakan rasa dan momen uniknya secara spontan, bukan seperti baca skrip kaku.",
        "Sisipkan transisi suasana sekitar (langit/pohon/ekspresi puas) tiap 3 detik."
      ]
    },
    {
      id: "food_mukbang", niche: "cerita", allowWiki: false, vibe: "sensory_vlog",
      kw: /makan|anggur|buah|mukbang|asmr|pedas|jajan|masak|resep|minum|es|bakso|mie|seblak|matcha|kue|coklat|enak|kuliner/i,
      audience: "Pecinta kuliner, foodies & penikmat konten mukbang/ASMR",
      pain: "cari referensi makanan enak dan konten yang bikin puas ditonton",
      angle: "Reaksi jujur, tekstur suara (crunch/sizzle), dan detail rasa yang menggugah selera",
      visual: "Shot super dekat tekstur makanan/gigitan pertama dalam 1 detik tanpa intro salam.",
      tags: ["#kulinerviral","#foodies","#jajanankekinian","#reviewjujur","#mukbangindonesia","#bikinngiler"],
      points: [
        "Mulai langsung di momen suapan/gigitan pertama dengan pencahayaan cerah.",
        "Deskripsikan tekstur dan rasanya dengan kata sensorik (renyah, lumer, seger, nendang).",
        "Beri rating jujur 1–10 plus alasan singkat apakah layak dibeli lagi."
      ]
    },
    {
      id: "vlog_lifestyle", niche: "cerita", allowWiki: false, vibe: "sensory_vlog",
      kw: /vlog|taman|piknik|healing|jalan|liburan|daily|aesthetic|estetik|santai|nongkrong|cafe|pantai|gunung|pov|morning|sore|weekend/i,
      audience: "Penonton lifestyle, anak muda & pencari inspirasi healing santai",
      pain: "penat rutinitas harian dan butuh hiburan ringan yang hangat",
      angle: "POV cerita singkat yang estetik, jujur, dan terasa seperti diajak jalan bareng",
      visual: "Buka dengan klip pergerakan kamera halus (walking shot) + teks POV tipis di tengah.",
      tags: ["#minivlog","#adayinmylife","#healingtime","#aestheticvlog","#ceritaharian","#fypindo"],
      points: [
        "Gunakan kalimat pembuka seolah mengajak teman dekat ikut jalan bareng.",
        "Potong klip cepat (1,5–2 detik per adegan) agar ritme vlog tidak membosankan.",
        "Tutup dengan satu pesan hangat atau pertanyaan ringan tentang aktivitas penonton."
      ]
    },
    {
      id: "kuliner_umkm", niche: "jualan", allowWiki: false, vibe: "problem_solver",
      kw: /nasi uduk|warung|jualan|dagang|gerobak|toko|saingan|pembeli|omzet|umkm|sepi|laris|pelanggan/i,
      audience: "Pelaku UMKM, pedagang & pemilik usaha lokal",
      pain: "kalah saing, perang harga, dan dagangan sepi pembeli",
      angle: "Pembeda rasa, visual display, dan pancingan repeat order tanpa banting harga",
      visual: "Close-up suasana dagangan/produk siap saji di detik ke-1 + teks kontras.",
      tags: ["#tipsjualan","#umkmindonesia","#strategibisnis","#ideusaha","#daganglaris","#jualanonline"],
      points: [
        "Ciptakan 1 ciri khas menu/layanan yang tidak dimiliki kompetitor sebelah.",
        "Rapikan pencahayaan dan tampilan depan agar langsung mencuri perhatian.",
        "Beri bonus kecil atau kartu langganan untuk mengunci pembeli datang kembali."
      ]
    },
    {
      id: "keuangan_cuan", niche: "edukasi", allowWiki: true, vibe: "problem_solver",
      kw: /kaya|uang|duit|cuan|gaji|nabung|invest|saham|modal|utang|penghasilan|sampingan|bisnis/i,
      audience: "Pekerja, mahasiswa & pemburu penghasilan tambahan",
      pain: "kerja keras tapi saldo jalan di tempat dan bingung mulai dari mana",
      angle: "Tutup kebocoran harian + bangun skill produktif yang langsung menghasilkan",
      visual: "Mulai dengan teks angka rupiah besar di layar + ekspresi tegas menatap kamera.",
      tags: ["#keuanganpribadi","#caracuan","#tipsnabung","#usahasampingan","#finansialsehat","#edukasikeuangan"],
      points: [
        "Audit 3 pengeluaran kecil rutin yang diam-diam memakan 20% gaji bulanan.",
        "Fokus kuasai 1 skill praktis yang bisa dijual lewat HP di luar jam kerja.",
        "Putar profit pertama jadi modal aset, jangan langsung menaikkan gaya hidup."
      ]
    },
    {
      id: "affiliate_produk", niche: "jualan", allowWiki: false, vibe: "problem_solver",
      kw: /affiliate|shopee|tiktok shop|keranjang|review|unboxing|skincare|baju|sepatu|gadget|racun|checkout/i,
      audience: "Calon pembeli online yang butuh bukti nyata sebelum checkout",
      pain: "takut barang zonk dan tidak sesuai foto iklan",
      angle: "Bukti tes langsung (before-after) + jujur soal kelebihan dan batasannya",
      visual: "Langsung tunjukkan aksi pemakaian produk di detik ke-1 tanpa intro.",
      tags: ["#racunshopee","#reviewproduk","#affiliateindonesia","#spillproduk","#barangunik","#wajibpunya"],
      points: [
        "Tunjukkan bukti fungsi paling unggul dalam 4 detik pertama.",
        "Sebutkan 1 kekurangan jujur supaya penonton langsung percaya.",
        "Jelaskan siapa yang paling cocok pakai barang ini agar langsung klik keranjang."
      ]
    },
    {
      id: "tech_hp", niche: "edukasi", allowWiki: true, vibe: "problem_solver",
      kw: /hp|android|iphone|samsung|baterai|panas|lemot|lag|kamera|memori|ram|aplikasi|ai|website|coding|laptop/i,
      audience: "Pengguna smartphone & pencari trik teknologi instan",
      pain: "HP cepat panas, baterai boros, atau fitur keren belum terpakai",
      angle: "Setting tersembunyi 15 detik yang langsung terasa bedanya",
      visual: "Rekam layar langsung masuk menu Pengaturan + sorotan panah merah.",
      tags: ["#tipshp","#androidtips","#teknologi","#trikhp","#infotech","#tutorialhp"],
      points: [
        "Matikan aplikasi latar belakang yang diam-diam menguras RAM dan baterai.",
        "Aktifkan opsi optimasi jaringan/tampilan tersembunyi di menu sistem.",
        "Bersihkan cache berkala tanpa menghapus foto atau chat penting."
      ]
    },
    {
      id: "otomotif", niche: "edukasi", allowWiki: true, vibe: "problem_solver",
      kw: /motor|mobil|oli|vario|beat|nmax|mesin|servis|velg|ban|bensin|irit|cvt|knalpot|rem/i,
      audience: "Pengendara harian & penghobi perawatan kendaraan",
      pain: "mesin cepat kasar, boros BBM, dan boncos biaya bengkel",
      angle: "Kebiasaan kecil 5 menit yang menghemat biaya servis ratusan ribu",
      visual: "Close-up bagian mesin/oli motor + efek suara klik tegas.",
      tags: ["#tipsmotor","#otomotifindonesia","#rawatmotor","#infobengkel","#anakmotor","#servisrutin"],
      points: [
        "Sesuaikan kekentalan dan standar oli dengan spesifikasi mesin, bukan ikut-ikutan.",
        "Kenali bunyi atau getaran awal sebelum kerusakan merembet ke komponen mahal.",
        "Catat kilometer ganti oli dan servis CVT agar tarikan selalu responsif."
      ]
    },
    {
      id: "gaming", niche: "gaming", allowWiki: false, vibe: "problem_solver",
      kw: /game|rank|mabar|push|hero|build|combo|fps|clutch|hok|mlbb|ff|pubg|valorant|esport|winrate/i,
      audience: "Gamer kompetitif & penikmat highlight gameplay",
      pain: "lose streak, salah rotasi, dan bingung counter hero musuh",
      angle: "Trik mikro/makro 1 detik yang jarang disadari pemain publik",
      visual: "Potong 1 detik sebelum momen clutch/eliminasi lalu freeze-frame saat hook masuk.",
      tags: ["#gamingindonesia","#tipsrank","#gameplay","#esportsid","#mabar","#highlightgame"],
      points: [
        "Baca minimap 5 detik lebih awal sebelum kontes objektif dimulai.",
        "Sesuaikan item counter dengan damage terbesar lawan, jangan pakai build statis.",
        "Hukum musuh saat skill escape mereka sedang cooldown."
      ]
    },
    {
      id: "hobi_aquarium", niche: "edukasi", allowWiki: true, vibe: "problem_solver",
      kw: /ikan|koki|aquarium|akuarium|filter|air|pakan|tanaman|kucing|burung|peliharaan|kolam/i,
      audience: "Penghobi ikan hias, akuarium & pecinta hewan peliharaan",
      pain: "air cepat keruh, ikan stres/jamuran, dan pertumbuhan kurang maksimal",
      angle: "Rahasia kestabilan filter biologis & pola pakan terukur anti-ribet",
      visual: "Shot jernih gerakan ikan dari depan kaca + teks poin inti besar.",
      tags: ["#ikanhias","#aquariumindonesia","#ikankoki","#hobiikan","#tipsaquarium","#pecintaikan"],
      points: [
        "Perkuat media filtrasi biologis agar amonia tetap nol dan air sebening kristal.",
        "Berikan pakan berprotein tinggi dalam porsi kecil yang habis dalam 2 menit.",
        "Lakukan ganti air rutin 20–30% dengan suhu seragam agar ikan tidak stres."
      ]
    },
    {
      id: "konten_kreator", niche: "edukasi", allowWiki: false, vibe: "problem_solver",
      kw: /fyp|views|konten|tiktok|reels|shorts|youtube|edit|capcut|hook|algoritma|kreator|followers|viral/i,
      audience: "Konten kreator pemula & pengelola akun bisnis",
      pain: "views mentok di angka 200 dan penonton langsung swipe di detik ke-2",
      angle: "Psikologi 3 detik pertama & pola cutting cepat penahan retensi",
      visual: "Tampilkan perbandingan grafik retensi atau layar editor CapCut di detik ke-1.",
      tags: ["#kontenkreator","#tipsfyp","#belajartiktok","#strategikonten","#hookviral","#kreatorpemula"],
      points: [
        "Buang salam pembuka; langsung lempar rasa penasaran atau konflik di detik ke-1.",
        "Ubah visual, zoom, atau teks layar tiap 2,5 detik supaya otak penonton tetap fokus.",
        "Akhiri dengan pertanyaan spesifik yang mudah dijawab di kolom komentar."
      ]
    },
    {
      id: "kesehatan_fit", niche: "edukasi", allowWiki: true, vibe: "problem_solver",
      kw: /diet|olahraga|gym|futsal|lari|tidur|sehat|berat badan|otot|jerawat|rambut|kulit|vitamin/i,
      audience: "Anak muda & pekerja yang ingin tubuh lebih bugar dan sehat",
      pain: "susah konsisten, cepat lelah, dan hasil tidak kunjung terlihat",
      angle: "Perubahan rutinitas 10 menit sehari yang realistis dan tahan lama",
      visual: "Tunjukkan gerakan/kebiasaan nyata langsung di detik pertama.",
      tags: ["#hidupsehat","#tipsdiet","#olahragadirumah","#kesehatan","#bugarsehat","#rutinitassehat"],
      points: [
        "Mulai dari target kecil yang pasti bisa dilakukan meski sedang sibuk.",
        "Perbaiki kualitas tidur dan asupan air sebelum mengejar suplemen mahal.",
        "Catat progres mingguan supaya motivasi tetap terjaga."
      ]
    },
    {
      id: "motivasi_hidup", niche: "cerita", allowWiki: false, vibe: "sensory_vlog",
      kw: /hidup|mental|sukses|disiplin|malas|fokus|kerja|karir|nikah|pasangan|hubungan|capek|burnout|overthinking/i,
      audience: "Dewasa muda pencari sudut pandang tajam & relatable",
      pain: "overthinking, capek mental, dan merasa tertinggal dari orang lain",
      angle: "Realita jujur yang menenangkan sekaligus menggerakkan aksi nyata",
      visual: "Eye-contact tenang jarak dekat dengan pencahayaan hangat dan teks rapi.",
      tags: ["#selfimprovement","#motivasihidup","#ceritahati","#pengembangandiri","#mindsetpositif","#relatable"],
      points: [
        "Berhenti menunggu rasa siap; cukup mulai 5 menit pertama hari ini.",
        "Kurangi membandingkan proses sendiri dengan highlight media sosial orang lain.",
        "Lindungi energi harian dengan berani bilang tidak pada hal yang menguras fokus."
      ]
    }
  ],

  platforms: {
    tiktok: { name: "TikTok FYP", tag: "#fypindonesia", style: "cepat, punchy, langsung aksi/konflik, bahasa obrolan harian" },
    reels: { name: "IG Reels", tag: "#reelsindonesia", style: "estetik, relatable, bernilai tinggi untuk di-save dan share" },
    shorts: { name: "YT Shorts", tag: "#shortsindonesia", style: "padat rasa penasaran (curiosity loop) dan ritme cepat" },
    shopee: { name: "Shopee Video", tag: "#shopeevideo", style: "soft-selling jujur, fokus bukti nyata & manfaat langsung" }
  },

  extractKeywords(text) {
    return (text || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/)
      .filter(w => w.length >= 3 && !this.stopWords.has(w));
  },

  isRelevantFact(topic, title, snippet) {
    const kws = this.extractKeywords(topic).filter(w => w.length >= 4);
    if (kws.length < 1) return false;
    if (/daftar|episode|anime|manga|film|lagu|album|kecamatan|kelurahan|disambiguasi|bahasa gaul/i.test(title + " " + snippet)) {
      return false;
    }
    const tLow = (title || "").toLowerCase();
    const sLow = (snippet || "").toLowerCase();
    const titleHit = kws.some(k => tLow.includes(k));
    const snipHits = kws.filter(k => sLow.includes(k)).length;
    return titleHit && snipHits >= Math.min(2, kws.length);
  },

  analyzeTopic(raw, chosenNiche, platform = "tiktok") {
    const clean = (raw || "").trim().replace(/\s+/g, " ");
    const low = clean.toLowerCase();
    const matched = this.domains.find(d => d.kw.test(low)) || null;
    const niche = chosenNiche !== "umum" ? chosenNiche : (matched ? matched.niche : "edukasi");
    const vibe = matched ? matched.vibe : (/vlog|cerita|jalan|makan|liburan|sore/i.test(low) ? "sensory_vlog" : "problem_solver");

    let core = clean
      .replace(/^(cara|gimana cara|bagaimana cara|tips|trik|tutorial|solusi)\s+/i, "")
      .replace(/\?+$/, "").trim();
    if (core.length > 44) core = core.split(/[,.!?]/)[0].trim();

    const intent = vibe === "sensory_vlog"
      ? "hiburan_relatable"
      : (/sepi|saingan|gagal|rugi|rusak|panas|lemot|salah|susah/i.test(low) ? "masalah_urgensi" : "solusi_wawasan");

    const emoMap = {
      hiburan_relatable: "Sensory, Relatable & FOMO Pengalaman (Emotional Pull)",
      masalah_urgensi: "Takut Rugi & Butuh Solusi Cepat (Loss Aversion)",
      solusi_wawasan: "Penasaran & Ingin Hasil Praktis (Curiosity Gap)"
    };

    return {
      raw: clean,
      subject: core || clean,
      intent, vibe, domain: matched,
      allowWiki: matched ? matched.allowWiki : (vibe !== "sensory_vlog"),
      problem: matched ? matched.pain : "hasil belum optimal & penonton cepat bosan",
      niche,
      platform: this.platforms[platform] || this.platforms.tiktok,
      audience: matched ? matched.audience : "Penonton media sosial Indonesia aktif",
      emotion: emoMap[intent],
      angle: matched ? matched.angle : "Pembeda nyata yang langsung terasa di 3 detik pertama"
    };
  },

  buildHashtags(info, aiTags = []) {
    const kws = this.extractKeywords(info.subject);
    const topicTags = [];
    if (kws.length >= 2) topicTags.push("#" + kws[0] + kws[1]);
    kws.slice(0, 3).forEach(w => topicTags.push("#" + w));

    const domTags = info.domain?.tags || ["#kontenkreator", "#tipsbermanfaat", "#viralindonesia"];
    const merged = [...aiTags, ...topicTags, ...domTags, info.platform.tag, "#fyp"];
    const clean = [];
    const seen = new Set();
    for (const t of merged) {
      const tag = "#" + String(t || "").toLowerCase().replace(/[^a-z0-9]/g, "");
      if (tag.length > 2 && !seen.has(tag)) { seen.add(tag); clean.push(tag); }
      if (clean.length >= 10) break;
    }
    return clean;
  },

  // Mesin Prediksi Viral 6-Parameter + Estimasi Kurva Retensi 3 Detik
  predictViral(text, rate = 1.1, info = null) {
    const clean = (text || "").trim();
    const words = clean.split(/\s+/).filter(Boolean);
    const wCount = words.length;
    // Kecepatan bicara kreator TikTok Indonesia (~2.95 kata/dtk di 1.0x)
    const sec = +(wCount / (2.95 * (rate || 1.1))).toFixed(1);
    const low = clean.toLowerCase();

    // 1. Pacing Golden Window (0-22)
    let pacing = 10;
    if (sec >= 2.2 && sec <= 4.3) pacing = 22;
    else if ((sec >= 1.7 && sec < 2.2) || (sec > 4.3 && sec <= 4.9)) pacing = 17;
    else if (sec > 4.9 && sec <= 5.6) pacing = 12;

    // 2. Curiosity & Contrast Loop (0-20)
    let curiosity = 8;
    let cHits = 0;
    this.curiosityLexicon.forEach(w => { if (low.includes(w)) cHits++; });
    curiosity += Math.min(8, cHits * 4);
    if (/[?!—]|\.\.\./.test(clean)) curiosity += 4;
    curiosity = Math.min(20, curiosity);

    // 3. Power & Sensory Vocabulary (0-18)
    let power = 6;
    let pHits = 0;
    this.powerLexicon.forEach(w => { if (low.includes(w)) pHits++; });
    power += Math.min(12, pHits * 4);

    // 4. Relevansi Topik & Intent (0-16)
    let relevance = 12;
    if (info) {
      const kws = this.extractKeywords(info.subject);
      const hits = kws.filter(k => low.includes(k)).length;
      relevance = kws.length ? Math.min(16, 8 + Math.round((hits / Math.min(3, kws.length)) * 8)) : 14;
    }

    // 5. Ritme Lisan & Struktur (0-14)
    let rhythm = 8;
    if (wCount >= 8 && wCount <= 16) rhythm += 4;
    if (/\d+/.test(clean) || /[,—!?]/.test(clean)) rhythm += 2;
    rhythm = Math.min(14, rhythm);

    // 6. Platform Fit (0-10)
    const platformFit = (wCount <= 15 && sec <= 4.5) ? 10 : 7;

    const score = Math.max(45, Math.min(96, pacing + curiosity + power + relevance + rhythm + platformFit));
    const d1 = Math.min(97, Math.max(68, Math.round(score * 0.96 + 8)));
    const d2 = Math.min(93, Math.max(60, Math.round(d1 - (sec > 4.6 ? 12 : 6))));
    const d3 = Math.min(90, Math.max(52, Math.round(d2 - (sec > 4.6 ? 11 : 5))));

    let cls = "ok", label = `~${sec} dtk • Ideal`;
    if (sec < 1.8) { cls = "warn"; label = `~${sec} dtk • Singkat`; }
    else if (sec > 4.3 && sec <= 5.0) { cls = "warn"; label = `~${sec} dtk • Agak panjang`; }
    else if (sec > 5.0) { cls = "bad"; label = `~${sec} dtk • Pangkas!`; }

    return { score, sec, cls, label, ret: { d1, d2, d3 }, dims: { pacing, curiosity, power, relevance } };
  },

  // Alias kompatibilitas
  scoreHook(text, rate, info) { return this.predictViral(text, rate, info); },

  normalizeTTS(str) {
    return (str || "")
      .replace(/\bHP\b/g, "hape").replace(/\bFYP\b/gi, "ef wai pi")
      .replace(/\bPOV\b/gi, "pe o ve").replace(/\bASMR\b/gi, "a es em er")
      .replace(/\bUMKM\b/gi, "u em ka em").replace(/\bCTA\b/gi, "ce te a")
      .replace(/\bAI\b/g, "e ai").replace(/\bgak\b|\bga\b/gi, "nggak")
      .replace(/(\d+)\s*%/g, "$1 persen").replace(/[—–]/g, ", ").replace(/[#*_`]/g, "");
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
      const dur = Math.max(0.42, line.split(" ").length / (2.95 * rate));
      const blk = `${idx + 1}\n${fmt(cur)} --> ${fmt(cur + dur)}\n${line.toUpperCase()}`;
      cur += dur;
      return blk;
    }).join("\n\n");
  },

  buildLocalPack(info, tone, webFact) {
    const s = info.subject;
    const vis = info.domain?.visual || "Mulai langsung di adegan inti + teks 3 kata kontras di tengah.";
    const pts = info.domain?.points || [
      `Tunjukkan momen paling kuat dari ${s} langsung sejak detik pertama.`,
      "Gunakan bahasa obrolan jujur dan fokus ke satu detail yang paling bikin penasaran.",
      "Tutup dengan ajakan komentar yang spesifik agar interaksi langsung naik."
    ];
    const tags = this.buildHashtags(info);

    const sets = info.vibe === "sensory_vlog" ? [
      {
        label: "1. Twist Relatable (Pattern Interrupt)",
        intonation: "Nada santai kaget di kata 'ternyata', senyum natural ke kamera.",
        text: `Kirain ${s} bakal biasa aja, ternyata rasanya bikin nagih parah!`
      },
      {
        label: "2. POV Sensory (Curiosity & Vibe)",
        intonation: "Suara hangat dekat mic, beri jeda 0,3 detik sebelum kata terakhir.",
        text: `POV 30 detik healing murah: ${s} sore ini asli bikin lupa capek!`
      },
      {
        label: "3. Peringatan Ngiler (Emotional Pull)",
        intonation: "Tempo agak cepat dan antusias agar penonton berhenti scroll.",
        text: `Jangan skip detik ini—sensasi ${s} ini serius bikin langsung ngiler!`
      },
      {
        label: "4. Rahasia Momen (Specificity)",
        intonation: "Sebutkan angka dan detail secara santai seperti ngobrol ke teman.",
        text: `Baru sadar, 1 hal kecil pas ${s} ini ternyata paling bikin adem!`
      },
      {
        label: "5. Call-Out Personal (Direct Target)",
        intonation: "Tatap kamera seolah mengajak satu teman dekat ikut merasakan.",
        text: `Khusus kamu yang butuh healing, wajib tonton ${s} ini sampai habis!`
      }
    ] : [
      {
        label: "1. Kontradiksi Tajam (Pattern Interrupt)",
        intonation: "Tekankan kata pertama dengan nada tegas, jeda 0,3 detik.",
        text: `Stop pakai cara lama soal ${s}! Ternyata trik ini jauh lebih ampuh.`
      },
      {
        label: "2. Rahasia Tersembunyi (Curiosity Gap)",
        intonation: "Mulai agak pelan seperti membocorkan trik, naikkan energi di akhir.",
        text: `Jarang ada yang spill rahasia ${s} ini, padahal efeknya gila banget!`
      },
      {
        label: "3. Kesalahan Fatal (Loss Aversion)",
        intonation: "Tempo cepat dengan nada mengingatkan agar penonton berhenti scroll.",
        text: `90 persen orang rugi di ${s} cuma gara-gara 1 kesalahan fatal ini!`
      },
      {
        label: "4. Bukti & Solusi Cepat (Specificity)",
        intonation: "Ucapkan angka dengan jelas untuk membangun kepercayaan instan.",
        text: `Cuma butuh 3 langkah simpel buat beresin ${s}—catat poin nomor dua!`
      },
      {
        label: "5. Call-Out Menohok (Direct Target)",
        intonation: "Tatap lensa langsung seolah bicara ke satu orang yang butuh solusi.",
        text: `Khusus kamu yang masih pusing soal ${s}, jangan scroll—ini jalan keluarnya!`
      }
    ];

    return sets.map(item => ({
      ...item,
      visual: vis,
      by: "Smart KB v5",
      hashtags: tags,
      script:
        `[HOOK 0-3 DTK • ${info.platform.name}]\n${item.text}\n\n` +
        `[JEMBATAN 3-6 DTK]\n${info.vibe === "sensory_vlog" ? `Jujur awalnya cuma iseng coba ${s}, tapi pas dijalanin suasananya beneran beda.` : `Banyak orang muter-muter di hal rumit, padahal kunci ${s} ada di ${info.angle.toLowerCase()}.`}\n\n` +
        `[ISI 3 POIN UTAMA]\n1. ${pts[0]}\n2. ${pts[1]}\n3. ${pts[2]}` +
        (webFact ? `\n• Fakta Terverifikasi: ${webFact}` : "") +
        `\n\n[CTA PENUTUP]\nSimpan dulu biar gak lupa, dan tulis di komentar pendapatmu soal ${s}!\n\n` +
        `Hashtag: ${tags.join(" ")}`
    }));
  }
};
