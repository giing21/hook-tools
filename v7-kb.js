window.GS = window.GS || {};
window.GS.KB = {
  stop: new Set([
    "cara","jadi","gimana","bagaimana","kenapa","biar","agar","yang","dengan","untuk","dari","pada",
    "atau","tapi","karena","kalau","bisa","harus","orang","kita","kamu","saya","buat","bikin","soal",
    "ini","itu","dan","di","ke","the","and","for","with","who","will","its","our","ours","take","dec"
  ]),

  domains: [
    {
      n: "gaming", v: "event_hype",
      kw: /\b(esports?|hokesports|honor\s*of\s*kings|hok|kic\d*|knc\d*|kwc|ewc|fmvp|mpl|msc|mlbb|ffws|pubg|valorant|turnamen|championship|playoffs?|grand\s*final|showtime|skin|hero|mabar|rank|push\s*rank|winrate|build|combo|clutch)\b/i,
      aud: "Gamer kompetitif & komunitas esports Indonesia",
      pain: "takut ketinggalan jadwal turnamen, skin eksklusif & momen clutch",
      ang: "Hype turnamen kelas dunia, debut skin eksklusif & prediksi juara",
      vis: "Buka dengan klip trailer/momen clutch paling epik + teks tanggal/event besar di detik ke-1.",
      tags: ["#HoKIndonesia", "#EsportsID", "#GamingIndonesia", "#FYPIndonesia"],
      pts: [
        "Langsung tunjukkan highlight skin eksklusif atau momen krusial di 2 detik awal.",
        "Sebutkan tanggal, lokasi, dan fakta paling bikin hype tanpa bertele-tele.",
        "Tutup dengan pertanyaan prediksi tim juara agar kolom komentar langsung ramai."
      ]
    },
    {
      n: "jualan", v: "event_hype",
      kw: /\b(pre-?order|handraiser|launch|launching|rilis|flash\s*sale|cashback|voucher|trade-?in|samsung|galaxy|fold\d*|flip\d*|promo\s+besar|diskon)\b/i,
      aud: "Calon pembeli promo, tech enthusiast & pemburu cashback",
      pain: "takut kehabisan kuota promo, bonus eksklusif & periode terbatas",
      ang: "Sorotan benefit terbesar, bonus terbatas & batas waktu klaim",
      vis: "Tampilkan produk utama + badge angka promo/bonus besar di tengah layar detik ke-1.",
      tags: ["#PromoTerbatas", "#InfoGadget", "#TipsBelanja", "#FYPIndonesia"],
      pts: [
        "Sebutkan bonus atau potongan harga paling mencolok di 3 detik pertama.",
        "Jelaskan syarat dan tanggal berakhir secara singkat agar muncul rasa urgensi.",
        "Ajak penonton simpan postingan atau tanya varian/cara klaim di komentar."
      ]
    },
    {
      n: "cerita", v: "sensory_vlog",
      kw: /\b(makan|anggur|buah|mukbang|asmr|pedas|jajan|masak|resep|minum|es\s+(teh|buah|kopi|krim|campur)|bakso|mie|seblak|matcha|kue|coklat|enak|kuliner)\b/i,
      aud: "Pecinta kuliner, foodies & penikmat mukbang/ASMR",
      pain: "cari referensi makanan enak dan konten yang bikin ngiler seketika",
      ang: "Suara renyah asli (ASMR) + reaksi jujur tekstur dan rasa",
      vis: "Close-up gigitan pertama dalam 1 detik + suara asli renyah sebelum musik masuk.",
      tags: ["#KulinerViral", "#FoodVlog", "#JajananKekinian", "#ReviewJujur", "#ASMRMakan"],
      pts: [
        "Tangkap suara asli gigitan pertama 2 detik awal biar terasa nyata.",
        "Gambarkan rasa dengan kata sensorik (renyah, seger, lumer, nendang).",
        "Tutup dengan rating 1–10 jujur apakah layak dicoba lagi."
      ]
    },
    {
      n: "cerita", v: "sensory_vlog",
      kw: /\b(malam|kemerlap|hiburan|lampu\s+kota|vlog|taman|piknik|healing|sore|cafe|pantai|jalan-?jalan|pov|daily|weekend|nongkrong|estetik)\b/i,
      aud: "Penikmat vlog suasana, hiburan & gaya hidup anak muda",
      pain: "butuh tontonan seru, estetik, dan bikin ikut merasakan suasananya",
      ang: "Atmosfer visual + POV jujur yang menghidupkan suasana sejak detik pertama",
      vis: "Shot sinematik suasana paling ikonik di detik ke-1 + teks POV kontras.",
      tags: ["#MiniVlog", "#POVTikTok", "#AestheticVlog", "#HealingTime", "#CeritaHarian"],
      pts: [
        "Buka langsung dengan visual paling hidup tanpa intro basa-basi.",
        "Potong klip cepat 1,5 detik mengikuti ritme musik agar penonton betah.",
        "Sisipkan cerita singkat atau reaksi spontan yang relatable."
      ]
    },
    {
      n: "jualan", v: "problem_solver",
      kw: /\b(nasi\s*uduk|warung|jualan|dagang|gerobak|toko|saingan|pembeli|omzet|umkm|sepi|laris|pelanggan)\b/i,
      aud: "Pelaku UMKM, pedagang & pemilik usaha lokal",
      pain: "kalah saing, perang harga, dan dagangan sepi pembeli",
      ang: "Pembeda rasa, display menarik, dan pancingan pelanggan balik lagi",
      vis: "Tunjukkan produk siap saji atau suasana toko dari dekat di detik ke-1.",
      tags: ["#TipsJualan", "#UMKMIndonesia", "#StrategiBisnis", "#IdeUsaha", "#DagangLaris"],
      pts: [
        "Buat 1 pembeda utama (menu/porsi/layanan) yang langsung diingat pembeli.",
        "Rapikan pencahayaan dan tampilan depan agar menarik mata dari jauh.",
        "Beri bonus kecil atau paket hemat untuk memancing repeat order."
      ]
    },
    {
      n: "jualan", v: "problem_solver",
      kw: /\b(affiliate|shopee|tiktok\s*shop|keranjang|review|unboxing|skincare|baju|sepatu|racun|checkout)\b/i,
      aud: "Calon pembeli online yang butuh bukti nyata sebelum checkout",
      pain: "takut barang zonk dan tidak sesuai ekspektasi",
      ang: "Bukti tes langsung (before-after) + ulasan jujur plus-minusnya",
      vis: "Langsung tunjukkan aksi pemakaian produk di detik pertama tanpa salam.",
      tags: ["#RacunShopee", "#ReviewProduk", "#AffiliateIndonesia", "#SpillProduk", "#WajibPunya"],
      pts: [
        "Tunjukkan bukti fungsi paling unggul produk dalam 4 detik awal.",
        "Sebutkan 1 kekurangan jujur supaya kepercayaan penonton langsung naik.",
        "Jelaskan siapa yang paling cocok pakai barang ini biar cepat checkout."
      ]
    },
    {
      n: "edukasi", v: "problem_solver",
      kw: /\b(hp|android|iphone|baterai|panas|lemot|lag|kamera|memori|ram|aplikasi|ai|website|coding|laptop)\b/i,
      aud: "Pengguna smartphone & pencari trik teknologi praktis",
      pain: "perangkat cepat panas, lemot, dan fitur tersembunyi belum optimal",
      ang: "Setting tersembunyi 15 detik yang langsung terasa bedanya",
      vis: "Rekam layar langsung masuk menu Pengaturan + sorotan panah kontras.",
      tags: ["#TipsHP", "#AndroidTips", "#Teknologi", "#TrikHP", "#TutorialHP"],
      pts: [
        "Matikan proses latar belakang yang diam-diam menguras RAM dan baterai.",
        "Aktifkan opsi optimasi performa di menu pengaturan sistem.",
        "Bersihkan cache berkala tanpa menghapus data atau foto penting."
      ]
    },
    {
      n: "edukasi", v: "problem_solver",
      kw: /\b(motor|mobil|oli|vario|beat|nmax|mesin|servis|velg|ban|bensin|irit|cvt|knalpot|rem)\b/i,
      aud: "Pengendara harian & penghobi perawatan kendaraan",
      pain: "mesin cepat kasar, boros BBM, dan boncos biaya bengkel",
      ang: "Kebiasaan kecil 5 menit yang menghemat biaya servis ratusan ribu",
      vis: "Close-up bagian mesin/oli motor + teks peringatan besar.",
      tags: ["#TipsMotor", "#OtomotifIndonesia", "#RawatMotor", "#InfoBengkel", "#AnakMotor"],
      pts: [
        "Gunakan spesifikasi oli sesuai standar mesin, bukan asal ikut tren.",
        "Kenali gejala bunyi/getaran awal sebelum kerusakan merembet mahal.",
        "Jadwalkan ganti oli dan servis CVT rutin agar tarikan tetap enteng."
      ]
    },
    {
      n: "edukasi", v: "problem_solver",
      kw: /\b(ikan|koki|aquarium|akuarium|filter|air|pakan|kucing|burung|peliharaan|kolam)\b/i,
      aud: "Penghobi ikan hias, akuarium & hewan peliharaan",
      pain: "air cepat keruh, ikan stres, dan pertumbuhan kurang maksimal",
      ang: "Kestabilan filter biologis & pola pakan terukur anti-ribet",
      vis: "Shot jernih gerakan ikan dari depan kaca + teks poin inti besar.",
      tags: ["#IkanHias", "#AquariumIndonesia", "#IkanKoki", "#TipsAquarium", "#PecintaIkan"],
      pts: [
        "Perkuat media filter biologis agar amonia nol dan air sebening kristal.",
        "Beri pakan berprotein terukur yang habis dalam 2 menit.",
        "Ganti air rutin 20–30% dengan suhu seragam agar ikan tetap aktif."
      ]
    },
    {
      n: "edukasi", v: "problem_solver",
      kw: /\b(fyp|views|konten|tiktok|reels|shorts|youtube|edit|capcut|hook|algoritma|kreator|followers|viral|kaya|uang|cuan|gaji|nabung|modal|bisnis)\b/i,
      aud: "Konten kreator, pekerja & pencari strategi praktis",
      pain: "hasil stagnan dan bingung menentukan langkah yang paling berdampak",
      ang: "Psikologi 3 detik pertama & strategi konkret yang langsung bisa dicoba",
      vis: "Tampilkan perbandingan hasil atau langkah utama langsung di detik ke-1.",
      tags: ["#KontenKreator", "#TipsFYP", "#StrategiKonten", "#HookViral", "#Edukasi"],
      pts: [
        "Buang basa-basi; langsung lempar konflik atau fakta utama di detik ke-1.",
        "Ganti sudut visual atau teks layar tiap 2,5 detik supaya mata tetap fokus.",
        "Akhiri dengan pertanyaan spesifik yang mudah dijawab di kolom komentar."
      ]
    }
  ],

  plats: {
    tiktok: { name: "TikTok FYP", tag: "#FYPIndonesia" },
    reels: { name: "IG Reels", tag: "#ReelsIndonesia" },
    shorts: { name: "YT Shorts", tag: "#ShortsIndonesia" },
    shopee: { name: "Shopee Video", tag: "#ShopeeVideo" }
  },

  kw(t) {
    return String(t || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/)
      .filter(w => w.length >= 3 && !this.stop.has(w));
  },

  analyze(raw, niche, plat = "tiktok") {
    const clean = String(raw || "").trim().replace(/\s+/g, " ");
    const dom = this.domains.find(d => d.kw.test(clean)) || null;
    const vibe = dom ? dom.v : (/\b(vlog|malam|jalan|makan|suasana|cerita)\b/i.test(clean) ? "sensory_vlog" : "problem_solver");
    const core = clean.replace(/^(cara|gimana|bagaimana|tips|trik|tutorial)\s+/i, "").replace(/\?+$/, "").trim().slice(0, 46);
    const emoMap = {
      event_hype: "Antusiasme, Kebanggaan & FOMO Momen Besar",
      sensory_vlog: "Sensory, Relatable & FOMO Pengalaman",
      problem_solver: "Penasaran & Butuh Solusi Cepat"
    };
    return {
      raw: clean, subject: core || clean, domain: dom, vibe,
      niche: niche !== "umum" ? niche : (dom ? dom.n : "edukasi"),
      platform: this.plats[plat] || this.plats.tiktok,
      audience: dom ? dom.aud : "Penonton media sosial Indonesia aktif",
      emotion: emoMap[vibe] || emoMap.problem_solver,
      angle: dom ? dom.ang : "Pembeda nyata yang langsung terasa sejak detik pertama"
    };
  },

  tags(info, aiTags = []) {
    const domTags = info.domain?.tags || ["#KontenKreator", "#TipsBermanfaat"];
    // Jangan pecah kata jadi tag aneh jika sudah masuk mode event/esports
    const extra = info.vibe === "event_hype"
      ? []
      : this.kw(info.subject).slice(0, 3).map(w => "#" + w);
    const base = [...aiTags, ...extra, ...domTags, info.platform.tag, "#FYP"];
    const out = [], seen = new Set();
    for (const x of base) {
      const t = "#" + String(x || "").replace(/[^a-zA-Z0-9_]/g, "");
      const low = t.toLowerCase();
      if (t.length > 2 && !seen.has(low)) { seen.add(low); out.push(t); }
      if (out.length >= 10) break;
    }
    return out;
  }
};
// === AKHIR FILE ===
    
