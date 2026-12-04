window.GS = window.GS || {};
window.GS.AU = {
  activeAu: null,
  activeIdx: null,
  voices: [],
  blobs: [],

  initVoices() {
    if (!("speechSynthesis" in window)) return;
    const load = () => { this.voices = speechSynthesis.getVoices(); };
    load();
    speechSynthesis.onvoiceschanged = load;
  },

  clearBlobs() {
    this.blobs.forEach(u => URL.revokeObjectURL(u));
    this.blobs = [];
  },

  stop() {
    const ENG = window.GS.ENG;
    if (ENG) ENG.stop();
    else if ("speechSynthesis" in window) speechSynthesis.cancel();
    if (this.activeAu) { this.activeAu.pause(); this.activeAu = null; }
    document.querySelectorAll(".hk-card.speaking").forEach(c => c.classList.remove("speaking"));
    document.querySelectorAll(".hk-btn-play.active").forEach(b => {
      b.classList.remove("active");
      b.textContent = "▶ Putar";
    });
    this.activeIdx = null;
  },

  syncEdit(i, newText, ctx) {
    const it = ctx.hooks[i];
    if (!it) return;
    it.text = newText;
    if (it.script) {
      it.script = it.script.replace(/(\[HOOK[^\]]*\]\n)[^\n]+/i, "$1" + newText);
      const sc = document.getElementById("sc-" + i);
      if (sc) sc.textContent = it.script;
    }
    const au = document.getElementById("au-" + i);
    const dl = document.getElementById("dl-" + i);
    if (au && au.src) {
      if (this.activeIdx === i) this.stop();
      au.removeAttribute("src");
      au.style.display = "none";
    }
    if (dl) dl.style.display = "none";
    window.GS.RN.updateMeta(i, ctx.hooks, ctx.rate, ctx.info, ctx.plat);
    window.GS.RN.syncStars(ctx.area, ctx.hooks, ctx.favs);
  },

  async play(i, btn, ctx) {
    if (this.activeIdx === i) return this.stop();
    this.stop();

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
        UI.toast("Audio studio sibuk, dialihkan ke suara standar.");
        this.stop();
      }
      if (blob) {
        const url = URL.createObjectURL(blob);
        this.blobs.push(url);
        const au = document.getElementById("au-" + i);
        const dl = document.getElementById("dl-" + i);
        if (dl) { dl.href = url; dl.download = `hook-${i + 1}.mp3`; dl.style.display = "inline-block"; }
        if (au) {
          au.src = url;
          au.style.display = "block";
          this.activeAu = au;
          au.onended = () => this.stop();
          try {
            await au.play();
            btn.textContent = "■ Stop";
            UI.toast("Audio HD siap + MP3!");
          } catch {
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

    if (!("speechSynthesis" in window)) return UI.toast("Browser tidak mendukung suara.");
    const v = this.voices.find(x => /id[-_]ID/i.test(x.lang)) || this.voices.find(x => /indones/i.test(x.name));
    this.activeIdx = i;
    if (card) card.classList.add("speaking");
    btn.classList.add("active");
    btn.textContent = "■ Stop";
    const done = () => this.stop();

    if (ENG) ENG.speakRhythm(spoken, ctx.rate, v, ctx.beat, done);
    else {
      const u = new SpeechSynthesisUtterance(spoken);
      u.lang = "id-ID"; u.rate = ctx.rate;
      if (v) u.voice = v;
      u.onend = u.onerror = done;
      speechSynthesis.speak(u);
    }
  },

  downloadSRT(i, text, rate) {
    const { VR, UI } = window.GS;
    const u = URL.createObjectURL(new Blob([VR.toSRT(text, rate)], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = u;
    a.download = `subtitle-hook-${i + 1}.srt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 2000);
    UI.toast("File .SRT siap ke CapCut!");
  }
};
// === AKHIR FILE ===
  
