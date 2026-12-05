window.GS = window.GS || {};
window.GS.SHW = {
  injectCSS() {
    if (document.getElementById("hkShwCss")) return;
    const s = document.createElement("style");
    s.id = "hkShwCss";
    s.textContent = [
      ".hk-shw{background:#11192c;border:1px solid rgba(99,102,241,.36);border-radius:14px;padding:14px;margin-top:16px;content-visibility:auto;contain-intrinsic-size:520px}",
      ".hk-shw-top{text-align:center;margin-bottom:12px}",
      ".hk-shw-pill{display:inline-block;font-size:.67rem;font-weight:700;letter-spacing:.4px;padding:3px 10px;border-radius:999px;background:rgba(34,211,238,.14);color:#67e8f9;border:1px solid rgba(34,211,238,.35);margin-bottom:6px}",
      ".hk-shw h2{margin:0 0 4px;font-size:1.05rem;color:#f8fafc}",
      ".hk-shw-sub{margin:0;font-size:.78rem;color:#94a3b8}",
      ".hk-shw-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:12px 0}",
      ".hk-shw-t{padding:8px 6px;border-radius:10px;border:1px solid rgba(255,255,255,.1);background:#1a2338;color:#94a3b8;font-size:.73rem;font-weight:700;cursor:pointer}",
      ".hk-shw-t.on{background:rgba(99,102,241,.24);border-color:#818cf8;color:#e0e7ff}",
      ".hk-shw-pane{display:none}.hk-shw-pane.on{display:block}",
      ".hk-feat-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}@media(max-width:560px){.hk-feat-grid{grid-template-columns:1fr}}",
      ".hk-feat{background:#0b1222;border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:10px;font-size:.76rem;color:#94a3b8}",
      ".hk-feat b{display:block;color:#e2e8f0;font-size:.8rem;margin-bottom:3px}",
      ".hk-cmp{width:100%;border-collapse:collapse;font-size:.74rem;color:#cbd5e1}",
      ".hk-cmp th,.hk-cmp td{padding:8px 6px;border-bottom:1px solid rgba(255,255,255,.08);text-align:left}",
      ".hk-cmp th{color:#67e8f9;background:rgba(15,23,42,.8)}.hk-cmp .yes{color:#34d399;font-weight:700}.hk-cmp .no{color:#f87171}",
      ".hk-eco-list{display:grid;gap:8px}",
      ".hk-eco-item{display:flex;justify-content:space-between;align-items:center;gap:10px;background:#0b1222;border:1px solid rgba(34,211,238,.22);border-radius:10px;padding:10px;text-decoration:none;color:#e2e8f0;font-size:.78rem}",
      ".hk-eco-item small{display:block;color:#94a3b8;font-size:.71rem}.hk-eco-tag{padding:4px 9px;border-radius:999px;font-size:.69rem;font-weight:700;background:rgba(34,211,238,.16);color:#67e8f9;flex-shrink:0}",
      ".hk-trust{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:12px;padding-top:10px;border-top:1px dashed rgba(255,255,255,.1);font-size:.7rem;color:#94a3b8}"
    ].join("");
    document.head.appendChild(s);
  },

  mount() {
    this.injectCSS();
    const anchor = document.getElementById("hkMP");
    if (!anchor || document.getElementById("hkShowcase")) return;

    const el = document.createElement("section");
    el.id = "hkShowcase";
    el.className = "hk-shw";
    el.setAttribute("aria-label", "Keunggulan Kualitas dan Ekosistem Studio");
    el.innerHTML =
      '<div class="hk-shw-top">' +
      '  <span class="hk-shw-pill">STANDAR KUALITAS STUDIO • 8 MESIN TERPADU</span>' +
      '  <h2>Mengapa Kualitas Studio Ini Setara Aplikasi Berbayar?</h2>' +
      '  <p class="hk-shw-sub">Dirancang khusus untuk algoritma video pendek Indonesia — tanpa langganan, tanpa login, dan siap rekam dalam hitungan detik.</p>' +
      '</div>' +
      '<div class="hk-shw-tabs">' +
      '  <button type="button" class="hk-shw-t on" data-st="0">🔬 8 Teknologi Inti</button>' +
      '  <button type="button" class="hk-shw-t" data-st="1">⚖️ vs App Berbayar</button>' +
      '  <button type="button" class="hk-shw-t" data-st="2">🎬 Alur Kerja 3-Langkah</button>' +
      '</div>' +
      '<div class="hk-shw-pane on" id="hkSp0"><div class="hk-feat-grid">' +
      '  <div class="hk-feat"><b>📈 Prediksi Retensi 6-Parameter</b>Menghitung daya henti jempol 0–1 dtk, ketegangan 1–2 dtk, dan kurva SVG realistis sesuai standar FYP.</div>' +
      '  <div class="hk-feat"><b>🛡 Radar Safe-Word Anti-Limit</b>Deteksi otomatis kata sensitif &amp; nama kompetitor lintas platform dengan perbaikan 1-klik.</div>' +
      '  <div class="hk-feat"><b>⚔️ A/B Hook Battle Simulator</b>Adu 2 variasi hook pada 4 metrik objektif untuk menentukan pembuka terkuat sebelum syuting.</div>' +
      '  <div class="hk-feat"><b>🩺 Otopsi Video Sepi (Re-Hooker)</b>Mendeteksi titik kabur penonton pada video lama (&lt;300 views) dan meracik 5 pembuka baru.</div>' +
      '  <div class="hk-feat"><b>🎙 Beat-Sync Audio + Auto-Fit 3,5 dtk</b>Jeda napas intonasi natural + kunci kecepatan otomatis agar durasi pas Golden Window + unduh MP3.</div>' +
      '  <div class="hk-feat"><b>🎞 Ekspor SRT CapCut &amp; Storyboard</b>Subtitle 3 kata ber-timestamp siap impor CapCut, judul overlay layar, dan 5 komentar pancingan polos.</div>' +
      '  <div class="hk-feat"><b>🌐 Multi-Konteks &amp; Auto-Localizer</b>Olah teks pengumuman hingga 1.200 karakter (Inggris/ID), otomatis format tanggal lokal &amp; proteksi 4K/24K.</div>' +
      '  <div class="hk-feat"><b>🕒 Brand Vault &amp; Jam Prime Time</b>Simpan sapaan/CTA khas akunmu secara lokal disertai radar jam unggah terbaik WIB/WITA/WIT.</div>' +
      '</div></div>' +
      '<div class="hk-shw-pane" id="hkSp1"><table class="hk-cmp">' +
      '  <thead><tr><th>Fitur Kreator</th><th>AI Biasa</th><th>App Berbayar</th><th>Studio Kami</th></tr></thead>' +
      '  <tbody>' +
      '    <tr><td>Skor Viral + Kurva Retensi 3 dtk</td><td class="no">✕</td><td class="yes">✓</td><td class="yes">✓ Gratis</td></tr>' +
      '    <tr><td>Radar Anti-Shadowban ID</td><td class="no">✕</td><td class="no">Terbatas</td><td class="yes">✓ 4 Platform</td></tr>' +
      '    <tr><td>Subtitle .SRT + Audio MP3</td><td class="no">✕</td><td class="yes">✓ Berbayar</td><td class="yes">✓ 1-Klik</td></tr>' +
      '    <tr><td>Bedah Video Sepi &amp; A/B Battle</td><td class="no">✕</td><td class="yes">✓ Pro</td><td class="yes">✓ Aktif</td></tr>' +
      '    <tr><td>Tanpa Login &amp; Privasi Lokal</td><td class="no">Wajib Akun</td><td class="no">Rp 250rb+/bln</td><td class="yes">✓ 100% Gratis</td></tr>' +
      '  </tbody></table></div>' +
      '<div class="hk-shw-pane" id="hkSp2"><div class="hk-eco-list">' +
      '  <div class="hk-eco-item"><div><b>1. Racik Hook, Skrip &amp; SRT (Di Sini)</b><small>Siapkan pembuka 3 detik terkuat, caption polos, dan pinned comment.</small></div><span class="hk-eco-tag">Aktif</span></div>' +
      '  <a class="hk-eco-item" href="/text-to-speech"><div><b>2. Studio Suara HD (Text-to-Speech)</b><small>Ubah skrip panjang menjadi narasi suara natural HD &amp; unduh MP3.</small></div><span class="hk-eco-tag">Buka ↗</span></a>' +
      '  <a class="hk-eco-item" href="/hd-tools"><div><b>3. Penjernih Video HD 60 FPS</b><small>Tingkatkan ketajaman &amp; kelancaran video sebelum diunggah ke FYP.</small></div><span class="hk-eco-tag">Buka ↗</span></a>' +
      '</div></div>' +
      '<div class="hk-trust"><span>🔒 100% Privasi Lokal</span><span>⚡ Tanpa Login</span><span>🇮🇩 Khusus Kreator Indonesia</span><span>📱 Ringan di HP</span></div>';

    anchor.insertAdjacentElement("afterend", el);
    el.querySelectorAll(".hk-shw-t").forEach(btn => {
      btn.onclick = () => {
        const idx = btn.dataset.st;
        el.querySelectorAll(".hk-shw-t").forEach(x => x.classList.remove("on"));
        el.querySelectorAll(".hk-shw-pane").forEach(x => x.classList.remove("on"));
        btn.classList.add("on");
        document.getElementById("hkSp" + idx)?.classList.add("on");
      };
    });
  }
};

(() => {
  const GS = window.GS;
  if (GS.UI && GS.UI.boot) {
    const orig = GS.UI.boot;
    GS.UI.boot = function() { const r = orig.apply(this, arguments); GS.SHW.mount(); return r; };
  }
})();
// === AKHIR FILE ===
