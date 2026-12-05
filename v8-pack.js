window.GS = window.GS || {};
window.GS.PACK = {
  _vIdx: 0,

  injectCSS() {
    if (document.getElementById("hkPackCss")) return;
    const s = document.createElement("style");
    s.id = "hkPackCss";
    s.textContent = [
      ".hk-ov-bar{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;padding:6px 9px;border-radius:8px;background:rgba(245,158,11,.1);border:1px solid rgba(245,158,11,.32);font-size:.72rem;color:#fde68a}",
      ".hk-mo-box{background:#10192b;border:1px solid rgba(52,211,153,.35);border-radius:14px;padding:12px;margin-bottom:12px}",
      ".hk-mo-ed{width:100%;min-height:112px;resize:vertical;background:#0a111f;color:#e2e8f0;border:1px solid rgba(255,255,255,.1);border-radius:9px;padding:9px;font-size:.8rem;line-height:1.5;font-family:inherit;margin:7px 0}",
      ".hk-sb-box{display:none;margin-top:8px;padding:9px;border-radius:9px;background:#0b1323;border:1px dashed rgba(34,211,238,.35);font-size:.75rem;color:#cbd5e1;line-height:1.55}",
      ".hk-sb-box.open{display:block}",
      ".hk-sb-box b{color:#67e8f9}"
    ].join("");
    document.head.appendChild(s);
  },

  makeOverlay(text) {
    const clean = String(text || "")
      .replace(/^(jujur|ternyata|stop|jangan skip|khusus kamu yang|bukan cuma|waktunya tiba)[,!—\s]*/i, "")
      .replace(/[?!.]+/g, " ")
      .replace(/\s+/g, " ").trim();
    const w = clean.split(" ").filter(Boolean);
    return w.slice(0, 5).join(" ").toUpperCase() || "TONTON 3 DETIK INI";
  },

  buildComments(info, plat) {
    let s = String(info?.subject || "topik ini").replace(/\s*\([^)]*\)/g, "").trim();
    if (window.GS.OPT) s = window.GS.OPT.sanitize(s, plat).text;
    const sl = s.startsWith("#") ? s : (s.charAt(0).toLowerCase() + s.slice(1));
    const sets = info?.vibe === "event_hype" ? [
      [
        `Tim mana nih yang paling kamu jagoin di ${s} nanti`,
        `Skin eksklusifnya kira kira bakal sekeren apa ya pas rilis`,
        `Ada yang rencana nonton langsung atau tim nobar bareng teman`,
        `Baru kali ini hype ${s} kerasa rame banget dari jauh hari`,
        `Kira kira bakal ada kejutan hero meta baru gak pas tanding nanti`
      ],
      [
        `Jujur paling ditunggu di ${s} bagian jadwal final atau skin barunya nih`,
        `Menurut kalian siapa yang paling kuat buat angkat piala kali ini`,
        `Wajib simpan jadwalnya biar gak kelewatan match pembuka ${s}`,
        `Tim yang udah siap begadang mantau ${s} mana suaranya`,
        `Prediksi skor akhir di panggung ${s} nanti bakal sengit banget sih`
      ]
    ] : info?.vibe === "sensory_vlog" ? [
      [
        `Suasana ${sl} kayak gini asli kelihatan adem banget`,
        `Biasanya paling enak datang jam berapa biar dapet vibe terbaik`,
        `Baru lihat videonya aja udah langsung pengen ikut nyobain`,
        `Lokasinya ramah buat santai sore bareng teman atau keluarga gak`,
        `Boleh dong spill rekomendasi spot ${sl} lain yang gak kalah seru`
      ],
      [
        `Serius ini sih definisi healing simpel yang bikin lupa capek`,
        `Kira kira butuh budget berapa buat nikmatin ${sl} kayak di video`,
        `Paling suka detail pas bagian awalnya kerasa nyata banget`,
        `Ada yang udah pernah mampir ke sini juga belum nih`,
        `Auto masuk daftar tujuan akhir pekan ini sih`
      ]
    ] : [
      [
        `Baru sadar ternyata poin soal ${sl} ini sering banget kelewat`,
        `Kalau buat pemula langkah pertama yang paling aman mulai dari mana ya`,
        `Poin nomor dua paling kena banget sih makasih udah diingetin`,
        `Di sini ada yang udah coba cara ini buat ${sl} dan kerasa bedanya`,
        `Boleh lanjut bahas detail praktik ${sl} di video berikutnya gak`
      ],
      [
        `Pantesan selama ini urusan ${sl} masih mentok di situ situ aja`,
        `Cara penyampaiannya simpel banget jadi langsung kebayang praktiknya`,
        `Izin simpan videonya dulu buat panduan praktik minggu ini`,
        `Menurut kalian tantangan paling berat di ${sl} bagian mananya`,
        `Kalau ada trik lanjutan soal ${sl} wajib spill lagi di part dua`
      ]
    ];
    return sets[this._vIdx % sets.length].join("\n");
  },

  buildStoryboard(info, firstHook) {
    const ov = this.makeOverlay(firstHook);
    const v3 = info?.domain?.vis || "Mulai langsung di aksi paling mencolok tanpa salam.";
    return [
      `<b>0–3 dtk [SFX: Whoosh / Bass Hit]:</b> ${v3} Tempel overlay besar <b>"${ov}"</b>.`,
      `<b>3–7 dtk [SFX: Pop Halus]:</b> Masuk kalimat jembatan + ganti sudut kamera atau zoom in 10%.`,
      `<b>7–12 dtk [SFX: Ding / Click]:</b> Tampilkan 3 poin inti/bukti nyata dengan pergantian klip tiap 2 detik.`,
      `<b>12–15 dtk [SFX: Riser Ringan]:</b> Tutup dengan CTA komentar + arahkan mata ke kolom komentar.`
    ].join("<br>");
  },

  mountPanel(res, hooks, plat) {
    this.injectCSS();
    const anchor = document.getElementById("hkAbBox") || document.getElementById("hkPinBox") || document.getElementById("hkBr");
    if (!anchor) return;
    let box = document.getElementById("hkPackBox");
    if (!box) {
      box = document.createElement("div");
      box.id = "hkPackBox";
      box.className = "hk-mo-box";
      anchor.insertAdjacentElement("afterend", box);
    }
    const paint = () => {
      const comm = this.buildComments(res.info, plat);
      const sb = this.buildStoryboard(res.info, hooks?.[0]?.text || "");
      box.innerHTML =
        `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">` +
        `<strong style="font-size:.82rem;color:#6ee7b7;">🎬 Paket Multi-Output (Komentar Polos &amp; Storyboard)</strong>` +
        `<span style="font-size:.69rem;color:#94a3b8;">Tanpa nomor • Siap paste massal</span></div>` +
        `<textarea id="hkMoEd" class="hk-mo-ed" aria-label="Komentar pancingan polos"></textarea>` +
        `<div class="hk-pin-acts">` +
        `<button type="button" id="hkMoCp" class="hk-btn hk-btn-cap">Salin Komentar Polos</button>` +
        `<button type="button" id="hkMoNx" class="hk-btn">↻ Variasi</button>` +
        `<button type="button" id="hkSbTog" class="hk-btn">🎞 Storyboard 15 dtk + SFX</button></div>` +
        `<div id="hkSbBox" class="hk-sb-box">${sb}</div>`;
      const ed = document.getElementById("hkMoEd");
      ed.value = comm;
      document.getElementById("hkMoCp").onclick = () => window.GS.RN.safeCopy(ed.value.trim(), "📋 5 Komentar polos disalin!");
      document.getElementById("hkMoNx").onclick = () => { this._vIdx++; paint(); };
      document.getElementById("hkSbTog").onclick = () => document.getElementById("hkSbBox").classList.toggle("open");
    };
    paint();
  },

  injectCardOverlays(hooks) {
    hooks.forEach((h, i) => {
      const ed = document.getElementById("ed-" + i);
      if (!ed || document.getElementById("ov-" + i)) return;
      const ovTxt = this.makeOverlay(h.text);
      const bar = document.createElement("div");
      bar.id = "ov-" + i;
      bar.className = "hk-ov-bar";
      bar.innerHTML =
        `<span>📺 <b>Overlay:</b> <span id="ovt-${i}">${window.GS.UI.esc(ovTxt)}</span></span>` +
        `<button type="button" class="hk-chip" style="padding:2px 8px;font-size:.67rem;">Salin</button>`;
      bar.querySelector("button").onclick = () => {
        const cur = document.getElementById("ovt-" + i)?.textContent || ovTxt;
        window.GS.RN.safeCopy(cur, "📺 Teks overlay disalin!");
      };
      ed.insertAdjacentElement("beforebegin", bar);
    });
  }
};

(() => {
  const GS = window.GS;
  if (GS.RN && GS.RN.renderAll) {
    const origRn = GS.RN.renderAll;
    GS.RN.renderAll = function(res, ui, hooks, ctx) {
      const r = origRn.apply(this, arguments);
      GS.PACK.mountPanel(res, hooks, ctx?.plat || "tiktok");
      GS.PACK.injectCardOverlays(hooks);
      return r;
    };
  }
  if (GS.RN && GS.RN.updateMeta) {
    const origUp = GS.RN.updateMeta;
    GS.RN.updateMeta = function(i, hooks) {
      const r = origUp.apply(this, arguments);
      const sp = document.getElementById("ovt-" + i);
      if (sp && hooks?.[i]) sp.textContent = GS.PACK.makeOverlay(hooks[i].text);
      return r;
    };
  }
})();
// === AKHIR FILE ===
