(() => {
  "use strict";
  const GS = window.GS || {};

  // 1. Fix Audio Race Condition (Request Token) + Optimasi syncEdit anti-lag ketikan
  if (GS.AU) {
    GS.AU._reqId = 0;
    const origStop = GS.AU.stop.bind(GS.AU);
    GS.AU.stop = function() {
      this._reqId++;
      return origStop();
    };

    GS.AU.play = async function(i, btn, ctx) {
      if (this.activeIdx === i) return this.stop();
      this.stop();
      const myId = ++this._reqId;
      const { VR, NET, UI, ENG } = window.GS;
      const raw = ctx.hooks[i]?.text?.trim();
      if (!raw) return UI.toast("Teks kosong.");
      const spoken = VR.normTTS(raw);
      const card = btn.closest(".hk-card");

      if (ctx.vMode === "studio") {
        let blob = null;
        try {
          this.activeIdx = i;
          if (card) card.classList.add("speaking");
          btn.classList.add("active");
          btn.textContent = "⏳ Memproses...";
          const paced = ENG ? ENG.formatStudio(spoken, ctx.beat) : spoken;
          blob = await NET.fetchAudio(paced, ctx.voice, ctx.rate);
        } catch {
          if (myId !== this._reqId) return;
          UI.toast("Audio studio sibuk, dialihkan ke suara standar.");
          origStop();
        }
        if (myId !== this._reqId) return;
        if (blob) {
          const url = URL.createObjectURL(blob);
          this.blobs.push(url);
          const au = document.getElementById("au-" + i);
          const dl = document.getElementById("dl-" + i);
          if (dl) { dl.href = url; dl.download = `hook-${i + 1}.mp3`; dl.style.display = "inline-block"; }
          if (au) {
            au.src = url; au.style.display = "block";
            this.activeAu = au;
            au.onended = () => { if (myId === this._reqId) this.stop(); };
            try {
              await au.play();
              if (myId !== this._reqId) { au.pause(); return; }
              btn.textContent = "■ Stop";
              UI.toast("Audio HD siap + MP3!");
            } catch {
              if (myId !== this._reqId) return;
              if (card) card.classList.remove("speaking");
              btn.classList.remove("active");
              btn.textContent = "▶ Putar";
              this.activeIdx = null;
              UI.toast("MP3 siap! Tekan ▶ di pemutar bawah.");
            }
          }
          return;
        }
      }

      if (myId !== this._reqId) return;
      if (!("speechSynthesis" in window)) return UI.toast("Browser tidak mendukung suara.");
      const v = this.voices.find(x => /id[-_]ID/i.test(x.lang)) || this.voices.find(x => /indones/i.test(x.name));
      this.activeIdx = i;
      if (card) card.classList.add("speaking");
      btn.classList.add("active");
      btn.textContent = "■ Stop";
      const done = () => { if (myId === this._reqId) this.stop(); };
      if (ENG) ENG.speakRhythm(spoken, ctx.rate, v, ctx.beat, done);
      else {
        const u = new SpeechSynthesisUtterance(spoken);
        u.lang = "id-ID"; u.rate = ctx.rate; if (v) u.voice = v;
        u.onend = u.onerror = done; speechSynthesis.speak(u);
      }
    };

    GS.AU.syncEdit = function(i, newText, ctx) {
      const it = ctx.hooks[i];
      if (!it) return;
      it.text = newText;
      if (it.script) {
        it.script = it.script.replace(/(\[HOOK[^\]]*\]\n)[^\n]+/i, (_, p1) => p1 + newText);
        if (GS.OPT && !GS.OPT.scan(newText, ctx.plat).length && GS.OPT.scan(it.script, ctx.plat).length) {
          it.script = it.script.split("\n").map(l => GS.OPT.scan(l, ctx.plat).length ? GS.OPT.sanitize(l, ctx.plat).text : l).join("\n");
        }
        const sc = document.getElementById("sc-" + i);
        if (sc) sc.textContent = it.script;
      }
      const au = document.getElementById("au-" + i), dl = document.getElementById("dl-" + i);
      if (au && au.src) { if (this.activeIdx === i) this.stop(); au.removeAttribute("src"); au.style.display = "none"; }
      if (dl) dl.style.display = "none";
      GS.RN.updateMeta(i, ctx.hooks, ctx.rate, ctx.info, ctx.plat);
      GS.RN.syncStars(ctx.area, ctx.hooks, ctx.favs);
    };
  }

  // 2. Fix Teleprompter Float Accumulator + Delta-Time (Stabil di 60Hz & 120Hz)
  if (GS.UI) {
    GS.UI._tpPos = 0;
    GS.UI._tpLast = 0;
    GS.UI.setupTP = function() {
      const old = document.getElementById("hkTeleprompter"); if (old) old.remove();
      if (document.getElementById("hkTpM")) return;
      const m = document.createElement("div"); m.id = "hkTpM";
      m.innerHTML = '<div style="display:flex;justify-content:space-between;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,.12);font-size:.8rem;color:#67e8f9;"><strong>🎥 Teleprompter</strong><span id="hkTpSpd">Speed: 0.75x</span></div><div id="hkTpSc"></div><div class="hk-tpc"><button type="button" id="tpPlay" class="pri">▶ Mulai Gulir</button><button type="button" id="tpSlow">− Pelan</button><button type="button" id="tpFast">+ Cepat</button><button type="button" id="tpFont">Aa Font</button><button type="button" id="tpMir">⇄ Mirror</button><button type="button" id="tpCls" style="background:#7f1d1d;">✕ Tutup</button></div>';
      document.body.appendChild(m);
      const sc = () => document.getElementById("hkTpSc");
      const stop = () => {
        this._tpRun = false; this._tpLast = 0;
        cancelAnimationFrame(this._tpRaf);
        const pb = document.getElementById("tpPlay"); if (pb) pb.textContent = "▶ Mulai Gulir";
      };
      const step = now => {
        if (!this._tpRun) return;
        const el = sc(), dt = this._tpLast ? Math.min(50, now - this._tpLast) : 16.67;
        this._tpLast = now;
        if (el) {
          if (Math.abs(el.scrollTop - Math.floor(this._tpPos)) > 4) this._tpPos = el.scrollTop;
          this._tpPos += this._tpSpd * (dt / 16.67);
          el.scrollTop = Math.floor(this._tpPos);
        }
        this._tpRaf = requestAnimationFrame(step);
      };
      document.getElementById("tpPlay").onclick = () => {
        if (this._tpRun) return stop();
        this._tpRun = true; this._tpLast = 0; this._tpPos = sc()?.scrollTop || 0;
        document.getElementById("tpPlay").textContent = "⏸ Jeda";
        this._tpRaf = requestAnimationFrame(step);
      };
      document.getElementById("tpSlow").onclick = () => { this._tpSpd = Math.max(0.3, +(this._tpSpd - 0.25).toFixed(2)); document.getElementById("hkTpSpd").textContent = `Speed: ${this._tpSpd}x`; };
      document.getElementById("tpFast").onclick = () => { this._tpSpd = Math.min(2.5, +(this._tpSpd + 0.25).toFixed(2)); document.getElementById("hkTpSpd").textContent = `Speed: ${this._tpSpd}x`; };
      document.getElementById("tpFont").onclick = () => { this._tpFIdx = (this._tpFIdx + 1) % 3; if (sc()) sc().style.fontSize = this._tpFonts[this._tpFIdx] + "px"; };
      document.getElementById("tpMir").onclick = () => sc()?.classList.toggle("mir");
      document.getElementById("tpCls").onclick = () => { stop(); m.classList.remove("open"); document.body.style.overflow = ""; };
      this._stopTP = stop;
    };
    GS.UI.openTP = function(text) {
      this.setupTP(); this._stopTP();
      const el = document.getElementById("hkTpSc");
      if (el) { el.textContent = text; el.scrollTop = 0; el.style.fontSize = this._tpFonts[this._tpFIdx] + "px"; }
      this._tpPos = 0;
      document.getElementById("hkTpM").classList.add("open");
      document.body.style.overflow = "hidden";
    };
  }

  // 3. Anti-Potong Kuota Saat Fallback Lokal
  if (GS.NET) {
    const origUseQ = GS.NET.useQuota.bind(GS.NET);
    GS.NET.useQuota = function() {
      if (this._skipQ) { this._skipQ = false; return this.getQuota(); }
      return origUseQ();
    };
    const origGen = GS.NET.generate.bind(GS.NET);
    GS.NET.generate = async function() {
      const res = await origGen.apply(this, arguments);
      this._skipQ = Boolean(res && !res.blocked && /Mode Cepat Studio/i.test(res.engine || ""));
      return res;
    };
  }

  // 4. Jaga Panjang Minimal Inti Re-Hooker (Cegah HTTP 400)
  if (GS.REH && GS.REH.diagnose) {
    const origDiag = GS.REH.diagnose.bind(GS.REH);
    GS.REH.diagnose = function(oldText, plat) {
      const oto = origDiag(oldText, plat);
      if (!oto.core || oto.core.trim().length < 4) oto.core = String(oldText || "").replace(/\s+/g, " ").trim();
      return oto;
    };
  }

  // 5. Konteks Non-Gaming (Promo / Pengumuman Umum tidak lagi disebut "Turnamen")
  if (GS.CTX && GS.CTX.contextPack) {
    const origPack = GS.CTX.contextPack.bind(GS.CTX);
    GS.CTX.contextPack = function(p, info) {
      if (info?.niche === "gaming" || /\b(esports?|hok|kic\d*|mlbb|turnamen|fmvp|skin|hero)\b/i.test(p.raw)) {
        return origPack(p, info);
      }
      const isPromo = info?.niche === "jualan" || /\b(promo|diskon|cashback|voucher|pre-?order|handraiser|trade-?in|gratis|bonus|samsung|galaxy)\b/i.test(p.raw);
      const sub = p.headline || p.subject || "info penting ini";
      const hi = p.highlight || (isPromo ? "penawaran spesialnya" : "detail utamanya");
      const dl = p.dateLoc || "periode terbatas";
      const tagStr = (p.hashtags.length ? p.hashtags : GS.KB.tags(info)).slice(0, 10).join(" ");
      const vis = info.domain?.vis || "Tampilkan visual produk/poster utama + teks tanggal besar di detik ke-1.";

      const list = isPromo ? [
        { label: "1. Sorotan Benefit Utama", intonation: "Tegas di kata pertama, tekankan benefit.", text: `Jangan kelewatan! ${sub} resmi dibuka dengan ${hi} di ${dl}!`, cap: `${sub} akhirnya resmi dibuka! 🔥\n\nKesempatan klaim ${hi} berlaku di ${dl}. Pastikan kamu cek syarat dan benefit utamanya sebelum kuota penuh!\n\n${tagStr}` },
        { label: "2. Urgensi Periode", intonation: "Tempo cepat membangun urgensi.", text: `Cuma berlaku sampai ${dl}—ini alasan ${sub} langsung jadi incaran!`, cap: `Waktunya terbatas sampai ${dl}! ⏳\n\nBanyak yang sudah incar ${sub} karena ${hi} jarang banget muncul dua kali.\n\nSimpan postingan ini biar gak lupa jadwalnya!\n\n${tagStr}` },
        { label: "3. Sudut Hemat", intonation: "Nada ramah seperti berbagi tips hemat.", text: `Daripada beli di waktu salah, cek dulu ${hi} dari ${sub}!`, cap: `Tips sebelum ambil keputusan: cek dulu penawaran ${sub} periode ${dl} karena ${hi} bikin jauh lebih hemat.\n\nTulis di komentar varian mana yang paling kamu incar!\n\n${tagStr}` },
        { label: "4. Pancingan Q&A", intonation: "Nada bertanya santai ke penonton.", text: `Menurutmu ${hi} di ${sub} kali ini sepadan buat langsung diambil?`, cap: `Jujur aja, lihat ${sub} dengan ${hi} di ${dl} bikin langsung mikir dua kali buat nunggu!\n\nKamu tim langsung ambil sekarang atau masih pantau dulu? Komen di bawah!\n\n${tagStr}` },
        { label: "5. Call-Out Target", intonation: "Tatap lensa langsung ke calon pembeli.", text: `Khusus kamu yang nunggu ${sub}, catat jadwal ${dl} ini sekarang!`, cap: `Kabar baik buat kamu yang dari kemarin nungguin ${sub}! 🎉\n\nSemua detail ${hi} resmi dibuka di ${dl}. Bagikan ke temanmu yang lagi nyari info ini juga!\n\n${tagStr}` }
      ] : [
        { label: "1. Kabar Utama", intonation: "Tegas dan informatif.", text: `Resmi diumumkan! ${sub} bakal hadir di ${dl}, simak detailnya!`, cap: `Update penting: ${sub} resmi dijadwalkan pada ${dl}.\n\nJangan lewatkan sorotan ${hi} yang paling ditunggu. Simpan info ini biar gak ketinggalan!\n\n${tagStr}` },
        { label: "2. Detail Penting", intonation: "Fokus ke poin utama.", text: `Bukan sekadar pengumuman—ada ${hi} di balik jadwal ${sub} ini!`, cap: `Banyak yang fokus ke tanggalnya, padahal ${hi} di ${sub} (${dl}) justru bagian paling menarik.\n\nMenurutmu bagian mana yang paling dinanti?\n\n${tagStr}` },
        { label: "3. Pengingat Jadwal", intonation: "Nada mengingatkan yang hangat.", text: `Catat tanggal ${dl} sekarang biar gak ketinggalan momen ${sub}!`, cap: `Tandai kalendermu untuk ${dl}! 📅\n\nSemua informasi penting seputar ${sub} sudah mulai bergulir. Simpan postingan ini sebagai pengingat!\n\n${tagStr}` },
        { label: "4. Pancingan Diskusi", intonation: "Bertanya antusias.", text: `Sudah siap menyambut ${sub} di ${dl}? Tulis rencanamu di bawah!`, cap: `Makin dekat ke ${dl}! Kira-kira apa ekspektasi terbesarmu untuk ${sub} kali ini?\n\nTulis pendapatmu di kolom komentar!\n\n${tagStr}` },
        { label: "5. Call-Out Komunitas", intonation: "Akrab dan langsung.", text: `Khusus kamu yang ikut mantau ${sub}, jangan skip info ${dl} ini!`, cap: `Buat kamu yang sudah nunggu update ${sub}, waktunya makin dekat di ${dl}!\n\nBagikan ke temanmu supaya gak ada yang ketinggalan info.\n\n${tagStr}` }
      ];
      return list.map(it => ({
        label: it.label, text: it.text, intonation: it.intonation, visual: vis, hashtags: p.hashtags,
        script: `[HOOK 0-3 DTK • ${info.platform.name}]\n${it.text}\n\n[VARIASI CAPTION SIAP POSTING]\n${it.cap}`
      }));
    };
  }

  GS.V10 = true;
})();
// === AKHIR FILE ===
        
