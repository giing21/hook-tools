window.GS = window.GS || {};
window.GS.VR = {
  power: ["stop","jangan","rahasia","salah","fatal","ternyata","pantesan","terbukti","gratis","rugi","bocoran","detik","persen","khusus","fakta","jarang","wajib","gagal","ampuh","simpel","cepat","viral","trik","pov","jujur","asli","serius","nagih","parah","seger","renyah","ngiler","healing","estetik","kemerlap","gemerlap","spill","kirain","auto","kaget","gila","cuan","laris","zonk","hemat","beda"],
  curio: ["ternyata","padahal","rahasia","jujur","kirain","baru sadar","jarang","cuma","tanpa","sebelum","begini","catat","lihat","jangan skip","siapa sangka"],

  predict(text, rate = 1.1, info = null) {
    const clean = String(text || "").trim();
    const words = clean.split(/\s+/).filter(Boolean);
    const wc = words.length;
    const sec = +(wc / (2.95 * (rate || 1.1))).toFixed(1);
    const low = clean.toLowerCase();

    let s = 44;
    if (sec >= 2.1 && sec <= 4.3) s += 16;
    else if ((sec >= 1.6 && sec < 2.1) || (sec > 4.3 && sec <= 5.0)) s += 10;
    else if (sec > 5.0) s -= 6;

    let cHit = 0; this.curio.forEach(w => { if (low.includes(w)) cHit++; });
    s += Math.min(10, cHit * 4) + (/[?!—]|\.\.\./.test(clean) ? 3 : 0);

    let pHit = 0; this.power.forEach(w => { if (low.includes(w)) pHit++; });
    s += Math.min(12, pHit * 4);

    if (info && window.GS.KB) {
      const kws = window.GS.KB.kw(info.subject);
      const hit = kws.filter(k => low.includes(k)).length;
      s += kws.length ? Math.min(9, 4 + Math.round((hit / Math.min(3, kws.length)) * 5)) : 7;
    } else s += 6;

    if (wc >= 8 && wc <= 15) s += 6;
    if (/\d+/.test(clean)) s += 3;

    const score = Math.max(48, Math.min(94, s));
    const d1 = Math.min(97, Math.max(70, Math.round(score * 0.96 + 8)));
    const d2 = Math.max(62, d1 - (sec > 4.6 ? 11 : 6));
    const d3 = Math.max(55, d2 - (sec > 4.6 ? 10 : 5));

    let cls = "ok", label = `~${sec} dtk • Ideal`;
    if (sec < 1.8) { cls = "warn"; label = `~${sec} dtk • Singkat`; }
    else if (sec > 4.3 && sec <= 5.0) { cls = "warn"; label = `~${sec} dtk • Agak panjang`; }
    else if (sec > 5.0) { cls = "bad"; label = `~${sec} dtk • Pangkas!`; }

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
    const vis = info.domain?.vis || "Mulai langsung pada adegan inti + teks 3 kata kontras.";
    const pts = info.domain?.pts || [
      `Tunjukkan momen terkuat dari ${s} tepat di 2 detik pertama.`,
      "Gunakan bahasa santai dan fokus pada satu detail paling memikat.",
      "Akhiri dengan pertanyaan ringan agar penonton ikut berkomentar."
    ];
    const tags = window.GS.KB.tags(info);
    const isVlog = info.vibe === "sensory_vlog";

    const list = isVlog ? [
      { label: "1. Twist Relatable", intonation: "Nada kaget santai di kata 'ternyata'.", text: `Kirain ${s} biasa aja, ternyata suasananya bikin nagih parah!` },
      { label: "2. POV Suasana", intonation: "Suara hangat dekat mic, jeda 0,3 detik.", text: `POV 30 detik menikmati ${s}—asli bikin lupa semua capek!` },
      { label: "3. Pemicu Penasaran", intonation: "Tempo antusias agar penonton berhenti scroll.", text: `Jangan skip detik ini—detail ${s} ini serius bikin takjub!` },
      { label: "4. Rahasia Momen", intonation: "Ucapkan angka jelas seperti bercerita ke teman.", text: `Baru sadar, 1 momen di ${s} ini paling jarang disadari orang!` },
      { label: "5. Call-Out Personal", intonation: "Tatap lensa seolah mengajak teman dekat.", text: `Khusus kamu pencari suasana beda, wajib lihat ${s} sampai habis!` }
    ] : [
      { label: "1. Kontradiksi Tajam", intonation: "Tekankan kata pertama dengan tegas.", text: `Stop pakai cara lama soal ${s}! Ternyata trik ini jauh lebih ampuh.` },
      { label: "2. Rahasia Tersembunyi", intonation: "Pelan di awal, naikkan energi di akhir.", text: `Jarang ada yang spill rahasia ${s} ini, padahal efeknya gila!` },
      { label: "3. Kesalahan Fatal", intonation: "Tempo cepat memicu urgensi.", text: `90 persen orang rugi di ${s} cuma gara-gara 1 kesalahan fatal ini!` },
      { label: "4. Bukti & Solusi Cepat", intonation: "Ucapkan angka dengan jelas dan mantap.", text: `Cuma butuh 3 langkah simpel beresin ${s}—catat poin nomor dua!` },
      { label: "5. Call-Out Menohok", intonation: "Tatap lensa langsung ke penonton.", text: `Khusus kamu yang masih pusing soal ${s}, jangan skip—ini solusinya!` }
    ];

    return list.map(it => ({
      ...it, visual: vis, hashtags: tags,
      script: `[HOOK 0-3 DTK • ${info.platform.name}]\n${it.text}\n\n[JEMBATAN]\n${isVlog ? `Awalnya cuma mampir sebentar, tapi begitu merasakan ${s}, suasananya langsung beda.` : `Banyak yang terjebak cara rumit, padahal kuncinya ada di ${info.angle.toLowerCase()}.`}\n\n[ISI 3 POIN]\n1. ${pts[0]}\n2. ${pts[1]}\n3. ${pts[2]}\n\n[CTA]\nSimpan dulu biar gak lupa, lalu tulis pendapatmu soal ${s} di komentar!\n\nHashtag: ${tags.join(" ")}`
    }));
  }
};
// === AKHIR FILE ===
      
