window.GS = window.GS || {};
window.GS.KB = {
  stop: new Set(["cara","jadi","gimana","bagaimana","kenapa","biar","agar","yang","dengan","untuk","dari","pada","atau","tapi","karena","kalau","bisa","harus","orang","kita","kamu","saya","buat","bikin","soal","ini","itu","dan","di","ke"]),
  domains: [
    {
      n: "cerita", v: "sensory_vlog",
      kw: /malam|kemerlap|hiburan|kota|lampu|vlog|taman|piknik|healing|sore|cafe|pantai|jalan|pov|daily|weekend|nongkrong|estetik/i,
      aud: "Penikmat vlog suasana, hiburan & gaya hidup anak muda",
      pain: "butuh tontonan seru, estetik, dan bikin ikut merasakan suasananya",
      ang: "Atmosfer visual + POV jujur yang menghidupkan suasana sejak detik pertama",
      vis: "Shot sinematik pencahayaan/suasana paling ikonik di detik ke-1 + teks POV kontras.",
      tags: ["#nightvibes","#minivlog","#povtiktok","#aestheticvlog","#hiburanmalam","#ceritaharian"],
      pts: ["Buka langsung dengan visual paling berkilau/hidup tanpa intro basa-basi.","Pakai potongan klip cepat 1,5 detik mengikuti beat musik agar tidak bosan.","Sisipkan reaksi jujur atau cerita singkat yang bikin penonton merasa ikut hadir."]
    },
    {
      n: "cerita", v: "sensory_vlog",
      kw: /makan|anggur|buah|mukbang|asmr|pedas|jajan|masak|resep|minum|es|bakso|mie|seblak|matcha|kue|coklat|enak|kuliner/i,
      aud: "Pecinta kuliner, foodies & penikmat mukbang/ASMR",
      pain: "cari referensi makanan enak dan konten yang bikin ngiler seketika",
      ang: "Suara renyah asli (ASMR) + reaksi jujur tekstur dan rasa",
      vis: "Close-up gigitan pertama dalam 1 detik + suara asli renyah sebelum musik masuk.",
      tags: ["#kulinerviral","#foodvlog","#jajanankekinian","#reviewjujur","#asmrmakan","#bikinngiler"],
      pts: ["Tangkap suara asli gigitan pertama 2 detik awal biar terasa nyata.","Gambarkan rasa dengan kata sensorik (renyah, seger, lumer, nendang).","Tutup dengan rating 1–10 jujur apakah layak dicoba lagi."]
    },
    {
      n: "jualan", v: "problem_solver",
      kw: /nasi|uduk|warung|jualan|dagang|gerobak|toko|saingan|pembeli|omzet|umkm|sepi|laris|pelanggan/i,
      aud: "Pelaku UMKM, pedagang & pemilik usaha lokal",
      pain: "kalah saing, perang harga, dan dagangan sepi pembeli",
      ang: "Pembeda rasa, display menarik, dan pancingan pelanggan balik lagi",
      vis: "Tunjukkan kondisi ramai vs produk siap saji dari dekat di detik ke-1.",
      tags: ["#tipsjualan","#umkmindonesia","#strategibisnis","#ideusaha","#daganglaris","#jualanlaris"],
      pts: ["Buat 1 pembeda utama (menu/porsi/pelayanan) yang langsung diingat pembeli.","Perbaiki pencahayaan dan tampilan depan agar menarik mata dari jauh.","Beri bonus kecil atau paket hemat untuk memancing repeat order."]
    },
    {
      n: "edukasi", v: "problem_solver",
      kw: /kaya|uang|duit|cuan|gaji|nabung|invest|saham|modal|utang|penghasilan|sampingan|bisnis/i,
      aud: "Pekerja, anak muda & pencari penghasilan tambahan",
      pain: "kerja keras tapi saldo stagnan dan bingung mulai dari mana",
      ang: "Tutup kebocoran harian + bangun 1 skill produktif bernilai tinggi",
      vis: "Tampilkan teks angka rupiah besar di tengah layar + tatap lensa tegas.",
      tags: ["#keuanganpribadi","#caracuan","#tipsnabung","#usahasampingan","#finansialsehat","#edukasi"],
      pts: ["Catat dan potong 3 pengeluaran kecil yang diam-diam menggerus gaji.","Kuasai 1 skill digital/jualan yang bisa dikerjakan di luar jam kerja.","Putar hasil awal jadi aset produktif sebelum menaikkan gaya hidup."]
    },
    {
      n: "jualan", v: "problem_solver",
      kw: /affiliate|shopee|tiktok shop|keranjang|review|unboxing|skincare|baju|sepatu|gadget|racun|checkout/i,
      aud: "Calon pembeli online yang butuh bukti nyata sebelum checkout",
      pain: "takut barang zonk dan tidak sesuai ekspektasi",
      ang: "Bukti tes langsung (before-after) + ulasan jujur plus-minusnya",
      vis: "Langsung tunjukkan aksi pemakaian produk di detik pertama tanpa salam.",
      tags: ["#racunshopee","#reviewproduk","#affiliateindonesia","#spillproduk","#barangunik","#wajibpunya"],
      pts: ["Tunjukkan bukti fungsi paling unggul produk dalam 4 detik awal.","Sebutkan 1 kekurangan jujur supaya kepercayaan penonton langsung naik.","Jelaskan siapa yang paling cocok pakai barang ini biar cepat checkout."]
    },
    {
      n: "edukasi", v: "problem_solver",
      kw: /hp|android|iphone|samsung|baterai|panas|lemot|lag|kamera|memori|ram|aplikasi|ai|website|coding|laptop/i,
      aud: "Pengguna smartphone & pencari trik teknologi praktis",
      pain: "HP cepat panas, lemot, dan fitur tersembunyi belum optimal",
      ang: "Setting tersembunyi 15 detik yang langsung terasa bedanya",
      vis: "Rekam layar langsung masuk menu Pengaturan + sorotan panah kontras.",
      tags: ["#tipshp","#androidtips","#teknologi","#trikhp","#infotech","#tutorialhp"],
      pts: ["Matikan proses latar belakang yang diam-diam menguras RAM dan baterai.","Aktifkan opsi optimasi performa/jaringan di menu pengaturan sistem.","Bersihkan cache berkala tanpa menghapus data atau foto penting."]
    },
    {
      n: "edukasi", v: "problem_solver",
      kw: /motor|mobil|oli|vario|beat|nmax|mesin|servis|velg|ban|bensin|irit|cvt|knalpot|rem/i,
      aud: "Pengendara harian & penghobi perawatan kendaraan",
      pain: "mesin cepat kasar, boros BBM, dan boncos biaya bengkel",
      ang: "Kebiasaan kecil 5 menit yang menghemat biaya servis ratusan ribu",
      vis: "Close-up bagian mesin/oli motor + teks peringatan besar.",
      tags: ["#tipsmotor","#otomotifindonesia","#rawatmotor","#infobengkel","#anakmotor","#servisrutin"],
      pts: ["Gunakan spesifikasi oli sesuai standar mesin, bukan asal ikut tren.","Kenali gejala bunyi/getaran awal sebelum kerusakan merembet mahal.","Jadwalkan ganti oli dan servis CVT rutin agar tarikan tetap enteng."]
    },
    {
      n: "gaming", v: "problem_solver",
      kw: /game|rank|mabar|push|hero|build|combo|fps|clutch|hok|mlbb|ff|pubg|valorant|esport|winrate/i,
      aud: "Gamer kompetitif & penikmat highlight gameplay",
      pain: "lose streak, salah rotasi, dan bingung counter lawan",
      ang: "Trik mikro/makro 1 detik yang jarang dipakai pemain publik",
      vis: "Potong 1 detik sebelum momen clutch lalu freeze-frame saat hook masuk.",
      tags: ["#gamingindonesia","#tipsrank","#gameplay","#esportsid","#mabar","#highlightgame"],
      pts: ["Baca minimap 5 detik lebih awal sebelum kontes objektif dimulai.","Sesuaikan item counter dengan ancaman terbesar musuh.","Hukum lawan tepat saat skill kabur mereka sedang cooldown."]
    },
    {
      n: "edukasi", v: "problem_solver",
      kw: /ikan|koki|aquarium|akuarium|filter|air|pakan|tanaman|kucing|burung|peliharaan|kolam/i,
      aud: "Penghobi ikan hias, akuarium & hewan peliharaan",
      pain: "air cepat keruh, ikan stres, dan pertumbuhan kurang maksimal",
      ang: "Kestabilan filter biologis & pola pakan terukur anti-ribet",
      vis: "Shot jernih gerakan ikan dari depan kaca + teks poin inti besar.",
      tags: ["#ikanhias","#aquariumindonesia","#ikankoki","#hobiikan","#tipsaquarium","#pecintaikan"],
      pts: ["Perkuat media filter biologis agar amonia nol dan air sebening kristal.","Beri pakan berprotein terukur yang habis dalam 2 menit.","Ganti air rutin 20–30% dengan suhu seragam agar ikan tetap aktif."]
    },
    {
      n: "edukasi", v: "problem_solver",
      kw: /fyp|views|konten|tiktok|reels|shorts|youtube|edit|capcut|hook|algoritma|kreator|followers|viral/i,
      aud: "Konten kreator pemula & pengelola akun bisnis",
      pain: "views mentok dan penonton langsung swipe di 2 detik awal",
      ang: "Psikologi retensi 3 detik pertama & ritme cutting cepat",
      vis: "Tampilkan layar editing/grafik retensi naik di detik pertama.",
      tags: ["#kontenkreator","#tipsfyp","#belajartiktok","#strategikonten","#hookviral","#kreatorpemula"],
      pts: ["Buang salam pembuka; lempar rasa penasaran langsung di detik ke-1.","Ganti sudut pandang atau teks layar tiap 2,5 detik.","Akhiri dengan pertanyaan spesifik yang mudah dijawab di komentar."]
    },
    {
      n: "cerita", v: "sensory_vlog",
      kw: /hidup|mental|sukses|disiplin|malas|fokus|kerja|karir|nikah|pasangan|hubungan|capek|burnout|overthinking|diet|olahraga|futsal/i,
      aud: "Dewasa muda pencari sudut pandang tajam & relatable",
      pain: "overthinking, lelah rutinitas, dan butuh dorongan nyata",
      ang: "Realita jujur yang menenangkan sekaligus memicu aksi",
      vis: "Eye-contact tenang jarak dekat dengan cahaya hangat dan teks rapi.",
      tags: ["#selfimprovement","#motivasihidup","#ceritahati","#mindsetpositif","#relatable","#fypindo"],
      pts: ["Mulai dari langkah kecil 5 menit hari ini tanpa menunggu mood sempurna.","Kurangi membandingkan proses sendiri dengan highlight orang lain.","Jaga energi dengan fokus pada satu prioritas utama setiap hari."]
    }
  ],
  plats: {
    tiktok: { name: "TikTok FYP", tag: "#fypindonesia" },
    reels: { name: "IG Reels", tag: "#reelsindonesia" },
    shorts: { name: "YT Shorts", tag: "#shortsindonesia" },
    shopee: { name: "Shopee Video", tag: "#shopeevideo" }
  },
  kw(t) {
    return String(t || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/)
      .filter(w => w.length >= 3 && !this.stop.has(w));
  },
  analyze(raw, niche, plat = "tiktok") {
    const clean = String(raw || "").trim().replace(/\s+/g, " ");
    const dom = this.domains.find(d => d.kw.test(clean.toLowerCase())) || null;
    const vibe = dom ? dom.v : (/vlog|malam|jalan|makan|suasana|cerita/i.test(clean) ? "sensory_vlog" : "problem_solver");
    const core = clean.replace(/^(cara|gimana|bagaimana|tips|trik|tutorial)\s+/i, "").replace(/\?+$/, "").trim().slice(0, 44);
    return {
      raw: clean, subject: core || clean, domain: dom, vibe,
      niche: niche !== "umum" ? niche : (dom ? dom.n : "edukasi"),
      platform: this.plats[plat] || this.plats.tiktok,
      audience: dom ? dom.aud : "Penonton media sosial Indonesia aktif",
      emotion: vibe === "sensory_vlog" ? "Sensory, Relatable & FOMO Pengalaman" : "Penasaran & Butuh Solusi Cepat",
      angle: dom ? dom.ang : "Pembeda nyata yang langsung terasa sejak detik pertama"
    };
  },
  tags(info, aiTags = []) {
    const k = this.kw(info.subject);
    const base = [...aiTags, ...(k.length >= 2 ? ["#" + k[0] + k[1]] : []), ...k.slice(0, 3).map(w => "#" + w), ...(info.domain?.tags || ["#kontenkreator", "#tipsbermanfaat"]), info.platform.tag, "#fyp"];
    const out = [], seen = new Set();
    for (const x of base) {
      const t = "#" + String(x || "").toLowerCase().replace(/[^a-z0-9]/g, "");
      if (t.length > 2 && !seen.has(t)) { seen.add(t); out.push(t); }
      if (out.length >= 10) break;
    }
    return out;
  }
};
// === AKHIR FILE ===
      
