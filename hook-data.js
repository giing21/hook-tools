window.HOOK_DB = {
  frameworks: [
    {
      id: "kontradiksi",
      label: "1. Kontradiksi (Pattern Interrupt)",
      intonation: "Tekankan kata pertama dengan nada tegas, jeda 0,3 detik sebelum kalimat inti.",
      tpl: {
        santai: [
          "Stop percaya mitos soal {t}! Jujur, selama ini banyak banget yang kebalik cara mikirnya.",
          "Maaf ya, tapi cara kebanyakan orang soal {t} justru bikin hasilnya makin ampas.",
          "Ternyata makin kamu paksain soal {t}, makin susah berhasilnya. Ini alasannya."
        ],
        tegas: [
          "Semua yang kamu dengar soal {t} itu salah besar. Ini fakta aslinya yang jarang dibahas.",
          "Lupakan teori lama tentang {t}. Kalau masih pakai cara itu, kamu cuma buang waktu.",
          "Masalah utama {t} bukan di modalnya, tapi di satu hal yang selama ini kamu abaikan."
        ],
        misterius: [
          "Aneh gak sih, makin banyak yang bahas {t}, tapi kok malah makin banyak yang gagal?",
          "Ada satu kebenaran soal {t} yang terdengar gak masuk akal, tapi justru itu yang berhasil.",
          "Jangan langsung percaya saran umum soal {t} sebelum kamu lihat bukti yang satu ini."
        ]
      }
    },
    {
      id: "rahasia",
      label: "2. Rahasia (Curiosity Gap)",
      intonation: "Turunkan volume sedikit di awal seolah membocorkan rahasia, lalu naikkan energi di akhir.",
      tpl: {
        santai: [
          "Sstt, jarang ada yang mau spill trik {t} ini, padahal efeknya gila banget kalau dicoba.",
          "Baru sadar ternyata ada jalan pintas soal {t} yang selama ini disembunyiin orang pro.",
          "Simpan video ini dulu—rahasia soal {t} ini belum banyak yang tahu."
        ],
        tegas: [
          "Ada satu rahasia di balik {t} yang sengaja gak dibocorin kompetitor. Catat baik-baik.",
          "Ini trik paling underrated soal {t} yang bisa langsung naikin hasil kamu hari ini.",
          "Orang yang jago di {t} selalu pakai satu pola tersembunyi ini. Begini caranya."
        ],
        misterius: [
          "Pernah kepikiran gak, kenapa orang tertentu gampang banget soal {t}? Ternyata ini kuncinya.",
          "Di balik {t} yang kelihatan simpel, ada satu detail kecil yang bikin bedanya jauh banget.",
          "Andai aku tahu rahasia soal {t} ini dari dulu, pasti gak bakal buang banyak tenaga."
        ]
      }
    },
    {
      id: "kesalahan",
      label: "3. Kesalahan Umum (Loss Aversion)",
      intonation: "Tempo agak cepat dengan nada mengingatkan agar memicu urgensi dan rasa penasaran.",
      tpl: {
        santai: [
          "Pantesan hasil {t} kamu gitu-gitu aja... cek deh, jangan-jangan masih lakuin kesalahan ini!",
          "Waduh, berhenti sekarang juga kalau kamu masih ngelakuin kesalahan fatal soal {t} ini.",
          "Banyak yang gak sadar, satu kebiasaan sepele di {t} ini pelan-pelan bikin rugi sendiri."
        ],
        tegas: [
          "90 persen pemula di {t} jatuh di lubang yang sama. Hentikan kebiasaan ini sekarang.",
          "Jangan lanjutkan {t} sebelum kamu perbaiki kesalahan paling fatal yang satu ini.",
          "Inilah alasan kenapa usaha kamu di {t} selalu mentok di tempat yang sama."
        ],
        misterius: [
          "Satu kesalahan kecil soal {t} ini kelihatannya sepele, tapi diam-diam bikin semuanya gagal.",
          "Coba jujur, kamu masih sering salah langkah di bagian {t} ini gak? Cek tanda-tandanya.",
          "Hati-hati, tanpa sadar banyak orang merusak hasil {t} mereka sendiri cuma gara-gara ini."
        ]
      }
    },
    {
      id: "hasil",
      label: "4. Bukti & Hasil Cepat (Specificity)",
      intonation: "Ucapkan angka atau durasi secara mantap dan jelas untuk membangun kepercayaan cepat.",
      tpl: {
        santai: [
          "Cuma butuh 30 detik buat ubah cara kamu soal {t}, dan hasilnya bakal langsung kerasa.",
          "Gak perlu ribet, cukup ubah satu langkah kecil di {t} ini biar hasilnya langsung beda.",
          "Aku udah tes sendiri trik {t} ini, dan serius—hasilnya jauh di luar ekspektasi."
        ],
        tegas: [
          "Ini langkah paling singkat dan terbukti buat dapetin hasil maksimal dari {t} tanpa drama.",
          "Dalam kurang dari satu menit, kamu bakal paham rumus praktis {t} yang langsung bisa dipakai.",
          "Bukan teori doang. Begini cara paling realistis buat beresin masalah {t} dari nol."
        ],
        misterius: [
          "Awalnya aku juga ragu, tapi pas ubah satu detail kecil soal {t}, bedanya langsung jauh banget.",
          "Lihat baik-baik apa yang terjadi pada {t} setelah aku terapkan satu perubahan sederhana ini.",
          "Cuma ganti satu hal di {t}, dan hasilnya langsung bikin orang-orang nanya pakai cara apa."
        ]
      }
    },
    {
      id: "callout",
      label: "5. Call-Out Menohok (Direct Target)",
      intonation: "Tatap lensa langsung, pakai nada obrolan personal seolah berbicara ke satu penonton.",
      tpl: {
        santai: [
          "Khusus kamu yang lagi pusing mikirin {t}, jangan di-scroll dulu—ini bakal nyelametin waktumu.",
          "Woi, kamu yang masih bingung soal {t}, sini merapat bentar, ada solusi simpel nih.",
          "Kalau kamu ngerasa mentok banget urusan {t}, anggap video ini tanda buat ubah strategi."
        ],
        tegas: [
          "Kalau kamu masih sering keteteran urusan {t}, berarti kamu wajib dengar ini sampai habis.",
          "Lewati video ini kalau kamu udah puas sama hasil {t} kamu sekarang. Kalau belum, simak.",
          "Buat kamu yang serius mau beresin masalah {t} minggu ini, fokus ke poin ini."
        ],
        misterius: [
          "Jujur aja, kamu sering ngerasa ada yang salah soal {t}, kan? Tenang, kamu gak sendirian.",
          "Pernah gak sih capek sendiri gara-gara {t}, padahal solusinya ternyata sedekat ini?",
          "Berhenti scroll 5 detik—apa kamu salah satu yang masih bingung soal {t}?"
        ]
      }
    }
  ],

  visuals: {
    umum: "Tampilkan 3 kata kunci besar di tengah layar detik ke-1 dengan warna kontras.",
    jualan: "Buka dengan close-up produk atau kondisi masalah sebelum pakai (before-after cepat).",
    edukasi: "Mulai dengan gestur menunjuk teks poin utama + efek suara whoosh tipis.",
    gaming: "Mulai 1 detik sebelum momen clutch/gagal tipis, lalu freeze-frame saat hook diucapkan.",
    cerita: "Rekam eye-contact jarak dekat tanpa intro 'halo guys', langsung masuk kalimat pertama."
  },

  platforms: {
    tiktok: "Pacing cepat (cut tiap 1,5–2 detik), teks rata tengah-atas aman dari caption.",
    shorts: "Looping akhir ke awal, subtitle besar dan bersih tanpa menutupi subjek.",
    shopee: "Tunjukkan barang fisik di 2 detik pertama + sebut manfaat paling terasa."
  },

  normalizeForTTS(str) {
    return str
      .replace(/\bHP\b/g, "hape")
      .replace(/\bFYP\b/gi, "ef wai pi")
      .replace(/\bPOV\b/gi, "pi o vi")
      .replace(/\bCTA\b/gi, "si ti ei")
      .replace(/\bgak\b/gi, "nggak")
      .replace(/(\d+)%/g, "$1 persen")
      .replace(/—/g, ", ");
  }
};
