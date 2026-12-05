window.GS = window.GS || {};
window.GS.LOC = {
  _lastText: "",
  months: { jan:"Januari",feb:"Februari",mar:"Maret",apr:"April",may:"Mei",jun:"Juni",jul:"Juli",aug:"Agustus",sep:"September",oct:"Oktober",nov:"November",dec:"Desember" },
  localize(str) {
    let s = String(str || "");
    const mRe = "Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t|tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?";
    s = s.replace(new RegExp("\\b(" + mRe + ")\\.?\\s+(\\d{1,2})\\b", "gi"), (_, m, d) => `${d} ${this.months[m.slice(0,3).toLowerCase()] || m}`);
    s = s.replace(new RegExp("\\b(\\d{1,2})\\s+(" + mRe + ")\\.?\\b", "gi"), (_, d, m) => `${d} ${this.months[m.slice(0,3).toLowerCase()] || m}`);
    return s.replace(/\b(?:UTC|GMT)\s*\+?\s*7\b/gi, "WIB")
      .replace(/\b(?:UTC|GMT)\s*\+?\s*8\b/gi, "WITA")
      .replace(/\b(?:UTC|GMT)\s*\+?\s*9\b/gi, "WIT")
      .replace(/\b(\d+(?:[.,]\d+)?)\s*K\b/gi, (f, n) => /^(2|4|8|16|24)$/.test(n) ? f : `${n} ribu`)
      .replace(/\b(\d+(?:[.,]\d+)?)\s*M\b/g, "$1 juta");
  },
  mountFitBtn() {
    const rv = document.getElementById("rateVal");
    if (!rv || document.getElementById("hkFitBtn")) return;
    const b = document.createElement("button");
    b.type = "button"; b.id = "hkFitBtn"; b.className = "hk-chip";
    b.style.cssText = "margin-left:6px;padding:2px 8px;font-size:.67rem;border-color:#22d3ee;color:#67e8f9;";
    b.textContent = "🎯 Auto-Fit 3,5 dtk";
    b.onclick = e => { e.preventDefault(); e.stopPropagation(); this.autoFit(); };
    rv.parentElement.appendChild(b);
  },
  autoFit() {
    const ae = document.activeElement;
    const txt = (ae?.classList?.contains("hk-editor") && ae.value) || document.getElementById("ed-0")?.value || this._lastText;
    if (!txt?.trim()) return window.GS.UI?.toast("Buat hook dulu lalu tekan Auto-Fit.");
    const wc = txt.trim().split(/\s+/).filter(Boolean).length;
    const sp = Math.max(0.85, Math.min(1.4, Math.round((wc / (2.95 * 3.5)) * 20) / 20));
    const rng = document.getElementById("rateRange");
    if (rng) { rng.value = sp.toFixed(2); rng.dispatchEvent(new Event("input")); }
    window.GS.UI?.toast(`🎯 Speed dikunci ke ${sp.toFixed(2)}x (~${(wc / (2.95 * sp)).toFixed(1)} dtk)!`);
  }
};

window.GS.KB = {
  stop: new Set(["cara","jadi","gimana","bagaimana","kenapa","biar","agar","yang","dengan","untuk","dari","pada","atau","tapi","karena","kalau","bisa","harus","orang","kita","kamu","saya","buat","bikin","soal","ini","itu","dan","di","ke","the","and","for","with","who","will","its","our","ours","take","dec"]),
  // [niche, vibe, regex, audience, angle, visual, tags, points]
  rawDom: [
    ["gaming","event_hype",/\b(esports?|hokesports|honor\s*of\s*kings|hok|kic\d*|knc\d*|kwc|ewc|fmvp|mpl|msc|mlbb|ffws|pubg|valorant|turnamen|championship|playoffs?|grand\s*final|showtime|skin|hero|mabar|rank|push\s*rank|winrate|build|combo|clutch)\b/i,"Gamer kompetitif & komunitas esports Indonesia","Hype turnamen kelas dunia, debut skin eksklusif & prediksi juara","Buka dengan klip trailer/momen clutch paling epik + teks tanggal/event besar di detik ke-1.",["#HoKIndonesia","#EsportsID","#GamingIndonesia","#FYPIndonesia"],["Langsung tunjukkan highlight skin eksklusif atau momen krusial di 2 detik awal.","Sebutkan tanggal, lokasi, dan fakta paling bikin hype tanpa bertele-tele.","Tutup dengan pertanyaan prediksi tim juara agar kolom komentar langsung ramai."]],
    ["jualan","event_hype",/\b(pre-?order|handraiser|launch|launching|rilis|flash\s*sale|cashback|voucher|trade-?in|samsung|galaxy|fold\d*|flip\d*|promo\s+besar|diskon)\b/i,"Calon pembeli promo, tech enthusiast & pemburu cashback","Sorotan benefit terbesar, bonus terbatas & batas waktu klaim","Tampilkan produk utama + badge angka promo/bonus besar di tengah layar detik ke-1.",["#PromoTerbatas","#InfoGadget","#TipsBelanja","#FYPIndonesia"],["Sebutkan bonus atau potongan harga paling mencolok di 3 detik pertama.","Jelaskan syarat dan tanggal berakhir secara singkat agar muncul rasa urgensi.","Ajak penonton simpan postingan atau tanya varian/cara klaim di komentar."]],
    ["cerita","sensory_vlog",/\b(makan|anggur|buah|mukbang|asmr|pedas|jajan|masak|resep|minum|es\s+(teh|buah|kopi|krim|campur)|bakso|mie|seblak|matcha|kue|coklat|enak|kuliner)\b/i,"Pecinta kuliner, foodies & penikmat mukbang/ASMR","Suara renyah asli (ASMR) + reaksi jujur tekstur dan rasa","Close-up gigitan pertama dalam 1 detik + suara asli renyah sebelum musik masuk.",["#KulinerViral","#FoodVlog","#JajananKekinian","#ReviewJujur","#ASMRMakan"],["Tangkap suara asli gigitan pertama 2 detik awal biar terasa nyata.","Gambarkan rasa dengan kata sensorik (renyah, seger, lumer, nendang).","Tutup dengan rating 1–10 jujur apakah layak dicoba lagi."]],
    ["cerita","sensory_vlog",/\b(malam|kemerlap|hiburan|lampu\s+kota|vlog|taman|piknik|healing|sore|cafe|pantai|jalan-?jalan|pov|daily|weekend|nongkrong|estetik)\b/i,"Penikmat vlog suasana, hiburan & gaya hidup anak muda","Atmosfer visual + POV jujur yang menghidupkan suasana sejak detik pertama","Shot sinematik suasana paling ikonik di detik ke-1 + teks POV kontras.",["#MiniVlog","#POVTikTok","#AestheticVlog","#HealingTime","#CeritaHarian"],["Buka langsung dengan visual paling hidup tanpa intro basa-basi.","Potong klip cepat 1,5 detik mengikuti ritme musik agar penonton betah.","Sisipkan cerita singkat atau reaksi spontan yang relatable."]],
    ["jualan","problem_solver",/\b(nasi\s*uduk|warung|jualan|dagang|gerobak|toko|saingan|pembeli|omzet|umkm|sepi|laris|pelanggan)\b/i,"Pelaku UMKM, pedagang & pemilik usaha lokal","Pembeda rasa, display menarik, dan pancingan pelanggan balik lagi","Tunjukkan produk siap saji atau suasana toko dari dekat di detik ke-1.",["#TipsJualan","#UMKMIndonesia","#StrategiBisnis","#IdeUsaha","#DagangLaris"],["Buat 1 pembeda utama (menu/porsi/layanan) yang langsung diingat pembeli.","Rapikan pencahayaan dan tampilan depan agar menarik mata dari jauh.","Beri bonus kecil atau paket hemat untuk memancing repeat order."]],
    ["jualan","problem_solver",/\b(affiliate|shopee|tiktok\s*shop|keranjang|review|unboxing|skincare|baju|sepatu|racun|checkout)\b/i,"Calon pembeli online yang butuh bukti nyata sebelum checkout","Bukti tes langsung (before-after) + ulasan jujur plus-minusnya","Langsung tunjukkan aksi pemakaian produk di detik pertama tanpa salam.",["#RacunShopee","#ReviewProduk","#AffiliateIndonesia","#SpillProduk","#WajibPunya"],["Tunjukkan bukti fungsi paling unggul produk dalam 4 detik awal.","Sebutkan 1 kekurangan jujur supaya kepercayaan penonton langsung naik.","Jelaskan siapa yang paling cocok pakai barang ini biar cepat checkout."]],
    ["edukasi","problem_solver",/\b(hp|android|iphone|baterai|panas|lemot|lag|kamera|memori|ram|aplikasi|ai|website|coding|laptop)\b/i,"Pengguna smartphone & pencari trik teknologi praktis","Setting tersembunyi 15 detik yang langsung terasa bedanya","Rekam layar langsung masuk menu Pengaturan + sorotan panah kontras.",["#TipsHP","#AndroidTips","#Teknologi","#TrikHP","#TutorialHP"],["Matikan proses latar belakang yang diam-diam menguras RAM dan baterai.","Aktifkan opsi optimasi performa di menu pengaturan sistem.","Bersihkan cache berkala tanpa menghapus data atau foto penting."]],
    ["edukasi","problem_solver",/\b(motor|mobil|oli|vario|beat|nmax|mesin|servis|velg|ban|bensin|irit|cvt|knalpot|rem)\b/i,"Pengendara harian & penghobi perawatan kendaraan","Kebiasaan kecil 5 menit yang menghemat biaya servis ratusan ribu","Close-up bagian mesin/oli motor + teks peringatan besar.",["#TipsMotor","#OtomotifIndonesia","#RawatMotor","#InfoBengkel","#AnakMotor"],["Gunakan spesifikasi oli sesuai standar mesin, bukan asal ikut tren.","Kenali gejala bunyi/getaran awal sebelum kerusakan merembet mahal.","Jadwalkan ganti oli dan servis CVT rutin agar tarikan tetap enteng."]],
    ["edukasi","problem_solver",/\b(ikan|koki|aquarium|akuarium|filter|air|pakan|kucing|burung|peliharaan|kolam)\b/i,"Penghobi ikan hias, akuarium & hewan peliharaan","Kestabilan filter biologis & pola pakan terukur anti-ribet","Shot jernih gerakan ikan dari depan kaca + teks poin inti besar.",["#IkanHias","#AquariumIndonesia","#IkanKoki","#TipsAquarium","#PecintaIkan"],["Perkuat media filter biologis agar amonia nol dan air sebening kristal.","Beri pakan berprotein terukur yang habis dalam 2 menit.","Ganti air rutin 20–30% dengan suhu seragam agar ikan tetap aktif."]],
    ["edukasi","problem_solver",/\b(fyp|views|konten|tiktok|reels|shorts|youtube|edit|capcut|hook|algoritma|kreator|followers|viral|kaya|uang|cuan|gaji|nabung|modal|bisnis)\b/i,"Konten kreator, pekerja & pencari strategi praktis","Psikologi 3 detik pertama & strategi konkret yang langsung bisa dicoba","Tampilkan perbandingan hasil atau langkah utama langsung di detik ke-1.",["#KontenKreator","#TipsFYP","#StrategiKonten","#HookViral","#Edukasi"],["Buang basa-basi; langsung lempar konflik atau fakta utama di detik ke-1.","Ganti sudut visual atau teks layar tiap 2,5 detik supaya mata tetap fokus.","Akhiri dengan pertanyaan spesifik yang mudah dijawab di kolom komentar."]]
  ],
  plats: { tiktok:{name:"TikTok FYP",tag:"#FYPIndonesia"}, reels:{name:"IG Reels",tag:"#ReelsIndonesia"}, shorts:{name:"YT Shorts",tag:"#ShortsIndonesia"}, shopee:{name:"Shopee Video",tag:"#ShopeeVideo"} },
  kw(t) { return String(t || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(w => w.length >= 3 && !this.stop.has(w)); },
  analyze(raw, niche, plat = "tiktok") {
    const clean = String(raw || "").trim().replace(/\s+/g, " ");
    const d = this.rawDom.find(x => x[2].test(clean));
    const dom = d ? { n:d[0], v:d[1], aud:d[3], ang:d[4], vis:d[5], tags:d[6], pts:d[7] } : null;
    const vibe = dom ? dom.v : (/\b(vlog|malam|jalan|makan|suasana|cerita)\b/i.test(clean) ? "sensory_vlog" : "problem_solver");
    const core = clean.replace(/^(cara|gimana|bagaimana|tips|trik|tutorial)\s+/i, "").replace(/\?+$/, "").trim().slice(0, 46);
    const emo = { event_hype:"Antusiasme, Kebanggaan & FOMO Momen Besar", sensory_vlog:"Sensory, Relatable & FOMO Pengalaman", problem_solver:"Penasaran & Butuh Solusi Cepat" };
    return { raw:clean, subject:core || clean, domain:dom, vibe, niche:niche !== "umum" ? niche : (dom ? dom.n : "edukasi"), platform:this.plats[plat] || this.plats.tiktok, audience:dom ? dom.aud : "Penonton media sosial Indonesia aktif", emotion:emo[vibe], angle:dom ? dom.ang : "Pembeda nyata yang langsung terasa sejak detik pertama" };
  },
  tags(info, aiTags = []) {
    const extra = info.vibe === "event_hype" ? [] : this.kw(info.subject).slice(0, 3).map(w => "#" + w);
    const base = [...aiTags, ...extra, ...(info.domain?.tags || ["#KontenKreator","#TipsBermanfaat"]), info.platform.tag, "#FYP"];
    const out = [], seen = new Set();
    for (const x of base) {
      const t = "#" + String(x || "").replace(/[^a-zA-Z0-9_]/g, "");
      if (t.length > 2 && !seen.has(t.toLowerCase())) { seen.add(t.toLowerCase()); out.push(t); }
      if (out.length >= 10) break;
    }
    return out;
  }
};

window.GS.VR = {
  hookOpen: /^(stop|jangan|kenapa|ternyata|jujur|pov|pantesan|rahasia|cuma|hanya|awalnya|kirain|siapa|hati-hati|ini|bukan|fakta|pernah|serius|baru|bayangin|ubah|cek|masih|waktunya|resmi|catat|khusus|menurutmu|\d+)/i,
  weakOpen: /^(halo|hai|assalam|selamat|oke|kali ini|di video|hari ini|nah guys|jadi gini)/i,
  tension: /(tapi|padahal|ternyata|bukan|tanpa|malah|justru|cuma|sebelum|alasannya|sampai|gara-gara|ketika|biar|daripada)/i,
  cliche: /(stop pakai cara lama|90 persen orang|jarang ada yang spill|padahal efeknya gila|bikin nagih parah|wajib tonton sampai habis|dijamin viral)/i,
  riskWords: /(jual\s*follower|beli\s*follower|suntik\s*follower|beli\s*like|judi|slot\s*gacor|pinjol|klik\s*link\s*di\s*bio|transfer\s*wa|nomor\s*wa)/i,
  sensory: /(renyah|seger|panas|lemot|sepi|rame|boncos|rugi|cuan|hemat|zonk|kemerlap|adem|kaget|fatal|ampuh|cepat|simpel|beda|nendang|lumer|gagal|laris|epik|resmi|debut)/i,
  predict(text, rate = 1.1, info = null, plat = "tiktok") {
    const clean = String(text || "").trim(), words = clean.split(/\s+/).filter(Boolean), wc = words.length;
    const sec = +(wc / (2.95 * (rate || 1.1))).toFixed(1), low = clean.toLowerCase(), f3 = words.slice(0, 3).join(" ").toLowerCase();
    let openP = 8 + (this.hookOpen.test(f3) ? 9 : 0) - (this.weakOpen.test(low) ? 14 : 0) + (words[0]?.length <= 8 && /[!?,]/.test(words.slice(0,4).join(" ")) ? 3 : 0);
    let holdP = 6 + (this.tension.test(low) ? 9 : 0) + (/[?!—]/.test(clean) ? 4 : 0) + (this.sensory.test(low) ? 5 : 0);
    const nums = clean.match(/\d+/g) || [];
    let specP = 4 + (nums.length && !/90\s*persen/i.test(low) ? 7 : 0) + (/\b(detik|menit|hari|ribu|juta|langkah|cara|trik|poin|hal|pola|celah)\b/i.test(low) ? 4 : 0);
    let paceP = sec >= 2.2 && sec <= 4.0 ? 16 : ((sec >= 1.7 && sec < 2.2) || (sec > 4.0 && sec <= 4.5)) ? 11 : sec <= 5.2 ? 5 : -6;
    let relP = 6;
    if (info && window.GS.KB) {
      const kws = window.GS.KB.kw(info.subject), hit = kws.filter(k => low.includes(k)).length;
      relP = kws.length ? Math.min(11, 3 + Math.round((hit / Math.min(3, kws.length)) * 8)) : 7;
    }
    const hasRisk = (window.GS.OPT?.scan(clean, plat).length > 0) || this.riskWords.test(low);
    let pen = 0, flag = "";
    if (this.cliche.test(low)) { pen += 12; flag = "Klise"; }
    if (hasRisk) { pen += 18; flag = "Rawan Limit"; }
    if (this.weakOpen.test(low)) flag = flag || "Intro Lemah";
    const score = Math.max(32, Math.min(92, 22 + openP + holdP + specP + paceP + relP - pen));
    const d1 = Math.max(42, Math.min(86, Math.round(48 + openP * 1.65 - (hasRisk ? 10 : 0) - (flag === "Klise" ? 5 : 0))));
    const d2 = Math.max(32, Math.min(d1 - 5, d1 - Math.max(6, Math.round(16 - holdP * 0.42 + (flag === "Klise" ? 4 : 0)))));
    const d3 = Math.max(22, Math.min(d2 - 4, d2 - Math.max(5, Math.round(14 - paceP * 0.45 + (sec > 4.4 ? 5 : 0) + (hasRisk ? 6 : 0)))));
    let cls = "ok", label = `~${sec} dtk • Tajam`;
    if (hasRisk) { cls = "bad"; label = `~${sec} dtk • ⚠ Rawan Limit`; }
    else if (sec > 4.9) { cls = "bad"; label = `~${sec} dtk • Pangkas!`; }
    else if (flag) { cls = "warn"; label = `~${sec} dtk • ⚠ ${flag}`; }
    else if (sec < 1.9) { cls = "warn"; label = `~${sec} dtk • Singkat`; }
    else if (sec > 4.1) { cls = "warn"; label = `~${sec} dtk • Padatkan`; }
    return { score, sec, cls, label, ret: { d1, d2, d3 } };
  },
  normTTS(s) {
    return window.GS.LOC.localize(s)
      .replace(/\bKIC\s*(\d+)/gi, "ka i ce $1").replace(/\bFMVP\b/gi, "ef em vi pi").replace(/\bHoK\b/g, "ha o ka").replace(/\bMLBB\b/gi, "em el be be")
      .replace(/\bHP\b/g, "hape").replace(/\bFYP\b/gi, "ef wai pi").replace(/\bPOV\b/gi, "pe o ve").replace(/\bASMR\b/gi, "a es em er")
      .replace(/\bUMKM\b/gi, "u em ka em").replace(/\bCTA\b/gi, "ce te a").replace(/\bgak\b|\bga\b/gi, "nggak")
      .replace(/(\d+)\s*%/g, "$1 persen").replace(/[—–]/g, ", ").replace(/[#*_`]/g, "");
  },
  toSRT(text, rate = 1.1) {
    const w = String(text || "").trim().split(/\s+/).filter(Boolean), out = [];
    const fmt = x => `00:${String(Math.floor(x/60)%60).padStart(2,"0")}:${String(Math.floor(x)%60).padStart(2,"0")},${String(Math.floor((x%1)*1000)).padStart(3,"0")}`;
    let cur = 0;
    for (let i = 0, n = 1; i < w.length; i += 3, n++) {
      const ch = w.slice(i, i + 3).join(" "), dur = Math.max(0.42, ch.split(" ").length / (2.95 * rate));
      out.push(`${n}\n${fmt(cur)} --> ${fmt(cur + dur)}\n${ch.toUpperCase()}`); cur += dur;
    }
    return out.join("\n\n");
  },
  localPack(info) {
    const s = info.subject, vis = info.domain?.vis || "Mulai langsung di aksi inti + teks 3 kata kontras.";
    const pts = info.domain?.pts || [`Tunjukkan inti terkuat dari ${s} tepat di 2 detik pertama.`, "Gunakan obrolan langsung ke masalah nyata tanpa basa-basi.", "Tutup dengan pertanyaan terbuka untuk memicu komentar."];
    const tags = window.GS.KB.tags(info), isVlog = info.vibe === "sensory_vlog";
    const list = isVlog ? [
      ["1. Twist Pengalaman","Nada kaget santai di kata 'padahal'.",`Awalnya ragu coba ${s}, padahal suasananya seenak ini.`],
      ["2. POV 15 Detik","Suara hangat dekat mic, jeda tipis.",`POV 15 detik menikmati ${s}—asli bikin lupa penat hari ini.`],
      ["3. Detail Tersembunyi","Tempo antusias agar mata tertahan.",`Lihat 1 detail kecil pas ${s} ini, bedanya langsung kerasa!`],
      ["4. Cerita Jujur","Santai seperti cerita ke teman dekat.",`Jujur, momen ${s} sore ini jauh di luar ekspektasiku.`],
      ["5. Ajak Penonton","Tatap kamera dengan nada ramah.",`Kalau lagi butuh suasana adem, ${s} ini patut kamu rasain.`]
    ] : [
      ["1. Kontradiksi Nyata","Tekankan kata pertama dengan tegas.",`Banyak yang fokus hal salah di ${s}, padahal kuncinya cuma satu.`],
      ["2. Celah Praktis","Pelan di awal, naikkan energi di akhir.",`Bukan soal modal besar, tapi 2 celah ${s} ini yang sering lewat.`],
      ["3. Jebakan Umum","Tempo cepat memicu kewaspadaan.",`Cek dulu sebelum rugi waktu di ${s}—hindari 1 kebiasaan ini.`],
      ["4. Bukti 3 Langkah","Ucapkan angka jelas dan mantap.",`Ubah 3 langkah kecil ini biar hasil ${s} langsung kelihatan beda.`],
      ["5. Call-Out Spesifik","Tatap lensa langsung ke audiens.",`Masih mentok urusan ${s}? Coba terapkan pola cepat ini dulu.`]
    ];
    return list.map(([label, intonation, text]) => ({
      label, text, intonation, visual:vis, hashtags:tags,
      script:`[HOOK 0-3 DTK • ${info.platform.name}]\n${text}\n\n[JEMBATAN]\n${isVlog ? `Tanpa ekspektasi tinggi, ternyata ${s} punya vibe yang beda.` : `Daripada muter-muter, langsung fokus ke ${info.angle.toLowerCase()}.`}\n\n[ISI 3 POIN]\n1. ${pts[0]}\n2. ${pts[1]}\n3. ${pts[2]}\n\n[CTA]\nSimpan dulu biar gak lupa, lalu tulis pengalamanmu soal ${s} di komentar!\n\nHashtag: ${tags.join(" ")}`
    }));
  }
};

window.GS.CTX = {
  SAMPLE_EVENT: "Ours to Take! 🏆\n\n⏳ Almost showtime. The world's highest stage — #KIC2026 — kicks off, and with it, the #KIC2025 FMVP Exclusive Skin makes its debut. 🔥\n\nWho will climb to the peak and claim the ultimate glory?\nDec 26, Jakarta — the answer is waiting. 👑\n#shineHoK #2026HoK #HonorofKings #HoKEsports",
  isLong(raw) { const t = String(raw || "").trim(); return t.length > 75 || t.includes("\n") || (t.match(/#[a-zA-Z0-9_]+/g) || []).length >= 2; },
  upgradeInput() {
    const old = document.getElementById("topicInput"); if (!old) return null;
    let ta = old;
    if (old.tagName !== "TEXTAREA") {
      ta = document.createElement("textarea"); ta.id = "topicInput"; ta.rows = 3; ta.maxLength = 1200;
      ta.value = old.value || ""; ta.setAttribute("aria-label", "Topik atau konteks konten");
      ta.placeholder = "Tulis topik singkat ATAU tempel teks/pengumuman lengkap (Inggris/Indonesia)...";
      ta.style.cssText = "min-height:82px;resize:vertical;line-height:1.45;"; old.replaceWith(ta);
    } else ta.maxLength = 1200;
    const lbl = document.querySelector('label[for="topicInput"]');
    if (lbl) lbl.innerHTML = '1. Topik / Tempel Konteks Lengkap <small id="hkCharCnt">(0/1200)</small>';
    const upCnt = () => { const c = document.getElementById("hkCharCnt"); if (c) c.textContent = `(${ta.value.length}/1200 • ${this.isLong(ta.value) ? "Mode Variasi Konteks" : "Mode Hook Cepat"})`; };
    ta.addEventListener("input", upCnt); upCnt();
    const chips = document.getElementById("quickChips");
    if (chips && !document.getElementById("hkChipCtx")) {
      const b = document.createElement("button"); b.type = "button"; b.id = "hkChipCtx"; b.className = "hk-chip";
      b.style.cssText = "border-color:rgba(34,211,238,.5);color:#67e8f9;"; b.textContent = "🏆 Contoh Event #KIC2026";
      b.dataset.t = this.SAMPLE_EVENT; chips.prepend(b);
    }
    window.GS.REH?.mountUI(ta);
    return ta;
  },
  parse(raw) {
    const text = String(raw || "").trim(), hashtags = Array.from(new Set(text.match(/#[a-zA-Z0-9_]+/g) || []));
    const lines = text.split(/\n+/).m
