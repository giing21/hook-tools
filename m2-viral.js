window.GS = window.GS || {};
window.GS.VR = {
  // Kata pemicu emosi/aksi & kata ketegangan tengah kalimat
  hookOpen: /^(stop|jangan|kenapa|ternyata|jujur|pov|pantesan|rahasia|cuma|hanya|awalnya|kirain|siapa|hati-hati|ini|bukan|fakta|pernah|serius|baru|bayangin|\d+)/i,
  weakOpen: /^(halo|hai|assalam|selamat|oke|kali ini|di video|hari ini|nah guys|jadi gini)/i,
  tension: /(tapi|padahal|ternyata|bukan|tanpa|malah|justru|cuma|sebelum|alasannya|sampai|gara-gara|ketika)/i,
  cliche: /(stop pakai cara lama|90 persen orang|jarang ada yang spill|padahal efeknya gila|bikin nagih parah|wajib tonton sampai habis|dijamin viral)/i,
  riskWords: /(jual\s*follower|beli\s*follower|suntik\s*follower|beli\s*like|judi|slot\s*gacor|pinjol|klik\s*link\s*di\s*bio|transfer\s*wa|nomor\s*wa)/i,
  sensory: /(renyah|seger|panas|lemot|sepi|rame|boncos|rugi|cuan|hemat|zonk|kemerlap|adem|kaget|fatal|ampuh|cepat|simpel|beda|nendang|lumer|gagal|laris)/i,

  predict(text, rate = 1.1, info = null) {
    const clean = String(text || "").trim();
    const words = clean.split(/\s+/).filter(Boolean);
    const wc = words.length;
    const sec = +(wc / (2.95 * (rate || 1.1))).toFixed(1);
    const low = clean.toLowerCase();
    const first3 = words.slice(0, 3).join(" ").toLowerCase();

    // 1. Kekuatan 3 kata pertama (Thumb-Stop)
    let openPts = 8;
    if (this.hookOpen.test(first3)) openPts += 9;
    if (this.weakOpen.test(low)) openPts -= 14;
    if (words[0] && words[0].length <= 8 && /[!?,]/.test(words.slice(0, 4).join(" "))) openPts += 3;

    // 2. Ketegangan & Curiosity Loop (Hold Detik ke-2)
    let holdPts = 6;
    if (this.tension.test(low)) holdPts += 9;
    if (/[?!—]/.test(clean)) holdPts += 4;
    if (this.sensory.test(low)) holdPts += 5;

    // 3. Spesifisitas & Bukti Konkret
    let specPts = 4;
    const nums = clean.match(/\d+/g) || [];
    if (nums.length && !/90\s*persen/i.test(low)) specPts += 7;
    if (/\b(detik|menit|hari|ribu|juta|langkah|cara|trik|poin|hal)\b/i.test(low)) specPts += 4;

    // 4. Pacing Golden Window (2.2 - 4.1 dtk optimal)
    let pacePts = 4;
    if (sec >= 2.2 && sec <= 4.0) pacePts = 16;
    else if ((sec >= 1.7 && sec < 2.2) || (sec > 4.0 && sec <= 4.5)) pacePts = 11;
    else if (sec > 4.5 && sec <= 5.2) pacePts = 5;
    else if (sec > 5.2) pacePts = -6;

    // 5. Relevansi Topik
    let relPts = 6;
    if (info && window.GS.KB) {
      const kws = window.GS.KB.kw(info.subject);
      const hit = kws.filter(k => low.includes(k)).length;
      relPts = kws.length ? Math.min(11, 3 + Math.round((hit / Math.min(3, kws.length)) * 8)) : 7;
    }

    // 6. Penalti Realitas (Klise + Risiko Limit/Shadowban)
    let penalty = 0, flag = "";
    if (this.cliche.test(low)) { penalty += 12; flag = "Klise"; }
    if (this.riskWords.test(low)) { penalty += 18; flag = "Rawan Limit"; }
    if (this.weakOpen.test(low)) { flag = flag || "Intro Lemah"; }

    const rawScore = 22 + openPts + holdPts + specPts + pacePts + relPts - penalty;
    const score = Math.max(32, Math.min(92, rawScore));

    // Kurva Retensi Realistis (Benchmark Short-Video Nyata)
    const d1 = Math.max(42, Math.min(86, Math.round(48 + openPts * 1.65 - (flag === "Rawan Limit" ? 10 : 0) - (flag === "Klise" ? 5 : 0))));
    const drop2 = Math.max(6, Math.round(16 - holdPts * 0.42 + (flag === "Klise" ? 4 : 0)));
    const d2 = Math.max(32, Math.min(d1 - 5, d1 - drop2));
    const drop3 = Math.max(5, Math.round(14 - pacePts * 0.45 + (sec > 4.4 ? 5 : 0) + (flag === "Rawan Limit" ? 6 : 0)));
    const d3 = Math.max(22, Math.min(d2 - 4, d2 - drop3));

    let cls = "ok", label = `~${sec} dtk • Tajam`;
    if (flag === "Rawan Limit") { cls = "bad"; label = `~${sec} dtk • ⚠ Rawan Limit`; }
    else if (sec > 4.9) { cls = "bad"; label = `~${sec} dtk • Pangkas!`; }
    else if (flag) { cls = "warn"; label = `~${sec} dtk • ⚠ ${flag}`; }
    else if (sec < 1.9) { cls = "warn"; label = `~${sec} dtk • Singkat`; }
    else if (sec > 4.1) { cls = "warn"; label = `~${sec} dtk • Padatkan`; }

    return { score, sec, cls, label, ret: { d1, d2, d3 } };
  },

  normTTS(s) {
    return String(s || "")
      .replace(/\bHP\b/g, "hape").replace(/\bFYP\b/gi, "ef wai pi")
      .replace(/\bPOV\b/gi, "pe o ve").replace(/\bASMR\b/gi, "a es em er")
      .replace(/\bUMKM\b/gi, "u em ka em").replace(/\bCTA\b/gi, "ce te a")
      .replace(/\bgak\b|\bga\b/gi, "nggak").replace(/(\d+)\s*%/g, "$1 persen")
      .replace(/[—–]/g, ", ").replace(/[#*_`]/g, "");
  },

  toSRT(text, rate = 1.1) {
    const w = String(text || "").trim().split(/\s+/).filter(Boolean);
    const out = [];
    const fmt = x => {
      const ms = Math.floor((x % 1) * 1000), sc = Math.floor(x) % 60, mn = Math.floor(x / 60) % 60;
      return `00:${String(mn).padStart(2, "0")}:${String(sc).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
    };
    let cur = 0;
    for (let i = 0, n = 1; i < w.length; i += 3, n++) {
      const chunk = w.slice(i, i + 3).join(" ");
      const dur = Math.max(0.42, chunk.split(" ").length / (2.95 * rate));
      out.push(`${n}\n${fmt(cur)} --> ${fmt(cur + dur)}\n${chunk.toUpperCase()}`);
      cur += dur;
    }
    return out.join("\n\n");
  },

  localPack(info) {
    const s = info.subject;
    const vis = info.domain?.vis || "Mulai langsung di aksi inti + teks 3 kata kontras.";
    const pts = info.domain?.pts || [
      `Tunjukkan inti paling kuat dari ${s} tepat di 2 detik pertama.`,
      "Gunakan obrolan langsung ke masalah nyata tanpa basa-basi.",
      "Tutup dengan pertanyaan terbuka untuk memicu komentar."
    ];
    const tags = window.GS.KB.tags(info);
    const isVlog = info.vibe === "sensory_vlog";

    const list = isVlog ? [
      { label: "1. Twist Pengalaman", intonation: "Nada kaget santai di kata 'padahal'.", text: `Awalnya ragu coba ${s}, padahal suasananya seenak ini.` },
      { label: "2. POV 15 Detik", intonation: "Suara hangat dekat mic, jeda tipis.", text: `POV 15 detik menikmati ${s}—asli bikin lupa penat hari ini.` },
      { label: "3. Detail Tersembunyi", intonation: "Tempo antusias agar mata tertahan.", text: `Lihat 1 detail kecil pas ${s} ini, bedanya langsung kerasa!` },
      { label: "4. Cerita Jujur", intonation: "Santai seperti cerita ke teman dekat.", text: `Jujur, momen ${s} sore ini jauh di luar ekspektasiku.` },
      { label: "5. Ajak Penonton", intonation: "Tatap kamera dengan nada ramah.", text: `Kalau lagi butuh suasana adem, ${s} ini patut kamu rasain.` }
    ] : [
      { label: "1. Kontradiksi Nyata", intonation: "Tekankan kata pertama dengan tegas.", text: `Banyak yang fokus hal salah di ${s}, padahal kuncinya cuma satu.` },
      { label: "2. Celah Praktis", intonation: "Pelan di awal, naikkan energi di akhir.", text: `Bukan soal modal besar, tapi 2 celah ${s} ini yang sering lewat.` },
      { label: "3. Jebakan Umum", intonation: "Tempo cepat memicu kewaspadaan.", text: `Cek dulu sebelum rugi waktu di ${s}—hindari 1 kebiasaan ini.` },
      { label: "4. Bukti 3 Langkah", intonation: "Ucapkan angka jelas dan mantap.", text: `Ubah 3 langkah kecil ini biar hasil ${s} langsung kelihatan beda.` },
      { label: "5. Call-Out Spesifik", intonation: "Tatap lensa langsung ke audiens.", text: `Masih mentok urusan ${s}? Coba terapkan pola cepat ini dulu.` }
    ];

    return list.map(it => ({
      ...it, visual: vis, hashtags: tags,
      script: `[HOOK 0-3 DTK • ${info.platform.name}]\n${it.text}\n\n[JEMBATAN]\n${isVlog ? `Tanpa ekspektasi tinggi, ternyata ${s} punya vibe yang beda dari biasanya.` : `Daripada muter-muter, langsung fokus ke ${info.angle.toLowerCase()}.`}\n\n[ISI 3 POIN]\n1. ${pts[0]}\n2. ${pts[1]}\n3. ${pts[2]}\n\n[CTA]\nSimpan dulu biar gak lupa, lalu tulis pengalamanmu soal ${s} di komentar!\n\nHashtag: ${tags.join(" ")}`
    }));
  }
};
// === AKHIR FILE ===
