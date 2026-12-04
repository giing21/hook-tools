window.GS = window.GS || {};
window.GS.OPT = {
  // [pola, pengganti aman, alasan, khusus platform (opsional)]
  rules: [
    [/\b(jual|beli|suntik|tambah)\s*(followers?|likers?|likes?|views?)\b/gi, "naikin interaksi akun", "rawan limit jangkauan"],
    [/\b(klik\s*)?(link\s*di\s*bio|cek\s*bio)\b/gi, "cek info di profil", "arahan keluar platform"],
    [/\b(transfer|chat|hubungi|nomor|no\.?)\s*(wa|whatsapp)\b/gi, "tanya lewat pesan langsung", "kontak eksternal"],
    [/\b(follow\s*balik|follback|f4f|l4l|like\s*dan\s*follow)\b/gi, "simpan biar gak kelewatan", "terdeteksi pancingan spam"],
    [/\b(dijamin\s*100%|pasti\s*sembuh|obat\s*kuat|tanpa\s*efek\s*samping)\b/gi, "hasilnya terasa bertahap", "klaim berlebihan"],
    [/\b(murah\s*banget|paling\s*murah|termurah\s*se-?indonesia)\b/gi, "harganya ramah di kantong", "klaim harga sensitif"],
    [/\b(giveaway|bagi-?bagi\s*(uang|duit|saldo))\b/gi, "apresiasi spesial penonton", "rawan filter spam"],
    [/\b(judi|slot\s*gacor|pinjol|galbay)\b/gi, "jebakan finansial", "kata terlarang platform"],
    [/\b(shopee|tokopedia|lazada)\b/gi, "toko sebelah", "nama platform kompetitor", "tiktok"],
    [/\b(tiktok\s*shop)\b/gi, "keranjang sebelah", "nama platform kompetitor", "shopee"]
  ],

  cliches: [
    [/\bstop\s+pakai\s+cara\s+lama\s+soal\b/gi, "Bukan cara lama, 1 pola"],
    [/\b90\s*persen\s+orang\s+rugi\s+di\b/gi, "Cuma 1 kebiasaan kecil di"],
    [/\bjarang\s+ada\s+yang\s+spill\s+rahasia\b/gi, "Bukan kebetulan, 1 trik"],
    [/\bpadahal\s+efeknya\s+gila\b/gi, "padahal bedanya langsung kerasa"],
    [/\bbikin\s+nagih\s+parah\b/gi, "asli bikin pengen balik lagi"],
    [/\bwajib\s+tonton\s+sampai\s+habis\b/gi, "simak 10 detik ini dulu"],
    [/\bjauh\s+lebih\s+ampuh\b/gi, "lebih cepat terasa"],
    [/\b(halo|hai)\s+(guys|semua|teman-?teman)[,!.\s]*/gi, ""],
    [/\b(oke|nah|jadi\s+gini)[,\s]+(kali\s+ini|di\s+video\s+ini)\s+(aku|saya|kita)\s+(mau|akan)\s+(bahas|kasih\s+tahu)\s*/gi, ""]
  ],

  fillers: [
    [/\b(yang\s+sangat|sangat\s+sekali|banget\s+deh|sebenarnya\s+tuh)\b/gi, ""],
    [/\b(supaya\s+bisa|agar\s+dapat)\b/gi, "biar"],
    [/\b(adalah\s+merupakan|merupakan)\b/gi, "itu"],
    [/\b(cara\s+untuk\s+bisa)\b/gi, "cara"]
  ],

  injectCSS() {
    if (document.getElementById("hkOptCss")) return;
    const s = document.createElement("style");
    s.id = "hkOptCss";
    s.textContent = [
      ".hk-radar{display:none;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;padding:7px 10px;border-radius:9px;background:rgba(239,68,68,.14);border:1px solid rgba(239,68,68,.42);font-size:.72rem;color:#fecaca}",
      ".hk-radar.on{display:flex}",
      ".hk-radar-btn{padding:4px 10px;border-radius:999px;border:1px solid #34d399;background:rgba(16,185,129,.22);color:#6ee7b7;font-size:.71rem;font-weight:700;cursor:pointer;flex-shrink:0}",
      ".hk-btn-boost{background:rgba(168,85,247,.18)!important;border-color:rgba(192,132,252,.5)!important;color:#e9d5ff!important}"
    ].join("");
    document.head.appendChild(s);
  },

  // Sinkronkan daftar kata rawan ke mesin skor m2-viral.js
  syncRisk() {
    if (!window.GS.VR) return;
    const src = this.rules.filter(r => !r[3]).map(r => r[0].source).join("|");
    window.GS.VR.riskWords = new RegExp(src, "i");
  },

  scan(text, plat = "tiktok") {
    const raw = String(text || "");
    const hits = [];
    for (const [re, rep, reason, pOnly] of this.rules) {
      if (pOnly && pOnly !== plat) continue;
      re.lastIndex = 0;
      const m = raw.match(re);
      if (m) hits.push({ bad: m[0], rep, reason });
    }
    return hits;
  },

  sanitize(text, plat = "tiktok") {
    let out = String(text || "");
    let count = 0;
    for (const [re, rep, , pOnly] of this.rules) {
      if (pOnly && pOnly !== plat) continue;
      re.lastIndex = 0;
      if (re.test(out)) {
        re.lastIndex = 0;
        out = out.replace(re, rep);
        count++;
      }
    }
    out = out.replace(/\s+/g, " ").trim();
    if (out) out = out[0].toUpperCase() + out.slice(1);
    return { text: out, count };
  },

  boost(text, rate = 1.1, info = null, plat = "tiktok") {
    const VR = window.GS.VR;
    const before = VR ? VR.predict(text, rate, info).score : 70;
    const hadRisk = this.scan(text, plat).length > 0;

    // 1. Bersihkan kata rawan limit dulu
    let t = this.sanitize(text, plat).text;
    // 2. Ganti klise & buang salam lemah
    for (const [re, rep] of this.cliches) t = t.replace(re, rep);
    for (const [re, rep] of this.fillers) t = t.replace(re, rep);
    t = t.replace(/\s+([,!?.])/g, "$1").replace(/\s+/g, " ").trim();

    // 3. Perkuat 3 kata pembuka jika masih datar
    const first3 = t.split(/\s+/).slice(0, 3).join(" ").toLowerCase();
    if (VR?.hookOpen && !VR.hookOpen.test(first3) && t) {
      const pre = info?.vibe === "sensory_vlog" ? "Jujur, " : "Ternyata 1 trik ";
      t = pre + t[0].toLowerCase() + t.slice(1);
    }

    // 4. Sisipkan ketegangan/angka ringan jika terlalu polos
    if (!/\d+/.test(t) && t.split(/\s+/).length <= 11) {
      t = t.replace(/\b(cara|trik|langkah|hal|kesalahan|kebiasaan)\b/i, "1 $1");
    }

    // 5. Pangkas halus agar masuk Golden Window (maks 13 kata)
    const words = t.split(/\s+/).filter(Boolean);
    if (words.length > 13) {
      t = words.slice(0, 13).join(" ").replace(/[,;:\-–—]+$/, "");
    }
    if (t && !/[!?]$/.test(t)) t += /\b(kenapa|gimana|apa|pernah)\b/i.test(t) ? "?" : "!";
    if (t) t = t[0].toUpperCase() + t.slice(1);

    const after = VR ? VR.predict(t, rate, info).score : before + 10;
    // Jangan pernah menurunkan skor kecuali memang membersihkan kata rawan limit
    if (!hadRisk && after < before) {
      return { changed: false, text, before, after: before };
    }
    return { changed: t !== text, text: t, before, after, secured: hadRisk };
  }
};
window.GS.OPT.injectCSS();
window.GS.OPT.syncRisk();
// === AKHIR FILE ===
