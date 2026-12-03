(() => {
  "use strict";

  const CONFIG = {
    // Isi URL API Edge-TTS kamu (POST { text, voice, rate } -> audio/mpeg)
    // Kosongkan dulu jika ingin pakai Browser TTS + tombol Studio TTS
    apiEndpoint: "",
    ttsStudioUrl: "https://giing.mobie.in/text-to-speech",
    storageKey: "giing_hooks_fav_v1"
  };

  const DB = window.HOOK_DB;
  if (!DB) return;

  const $ = (id) => document.getElementById(id);
  const el = {
    topic: $("topicInput"), niche: $("nicheSelect"), tone: $("toneSelect"),
    mode: $("voiceMode"), voice: $("edgeVoiceSelect"), rate: $("rateRange"),
    rateVal: $("rateVal"), gen: $("generateBtn"), shuffleAll: $("reshuffleAllBtn"),
    head: $("resultsHead"), area: $("resultsArea"), savedSec: $("savedSection"),
    savedList: $("savedList"), clearSaved: $("clearSavedBtn"), toast: $("hkToast")
  };

  let hooks = [], activeAudio = null, activeIdx = null, voices = [], blobUrls = [];

  const loadVoices = () => {
    if ("speechSynthesis" in window) voices = speechSynthesis.getVoices();
  };
  loadVoices();
  if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = loadVoices;

  const toast = (msg) => {
    el.toast.textContent = msg;
    el.toast.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.toast.classList.remove("show"), 2200);
  };

  const cleanTopic = (raw) => {
    const t = raw.trim().replace(/\s+/g, " ").replace(/[.!?]+$/, "");
    if (!t) return "";
    const w0 = t.split(" ")[0];
    return (w0.length > 1 && w0 === w0.toUpperCase()) ? t : t[0].toLowerCase() + t.slice(1);
  };

  const meterInfo = (text, rate) => {
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const sec = +(words / (2.55 * rate)).toFixed(1);
    if (sec < 1.8) return { c: "warn", t: `~${sec} dtk • Agak singkat` };
    if (sec <= 4.3) return { c: "ok", t: `~${sec} dtk • Ideal (Golden Window)` };
    if (sec <= 5.5) return { c: "warn", t: `~${sec} dtk • Agak panjang` };
    return { c: "bad", t: `~${sec} dtk • Terlalu panjang` };
  };

  const stopAudio = () => {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    if (activeAudio) { activeAudio.pause(); activeAudio = null; }
    document.querySelectorAll(".hk-card.speaking").forEach((c) => c.classList.remove("speaking"));
    document.querySelectorAll(".hk-btn-play.active").forEach((b) => {
      b.classList.remove("active");
      b.textContent = "▶ Putar Suara";
    });
    activeIdx = null;
  };

  const generate = (shuffle = false) => {
    const topic = cleanTopic(el.topic.value);
    if (!topic) { toast("Isi topik kasar dulu ya!"); el.topic.focus(); return; }
    stopAudio();
    blobUrls.forEach((u) => URL.revokeObjectURL(u));
    blobUrls = [];

    const tone = el.tone.value;
    const vis = DB.visuals[el.niche.value] || DB.visuals.umum;

    hooks = DB.frameworks.map((fw, i) => {
      const pool = fw.tpl[tone] || fw.tpl.santai;
      const prev = hooks[i]?.vIdx ?? -1;
      let vIdx = shuffle ? (prev + 1) % pool.length : Math.floor(Math.random() * pool.length);
      if (vIdx === prev) vIdx = (vIdx + 1) % pool.length;
      return { fw, vis, vIdx, text: pool[vIdx].replace(/\{t\}/g, topic) };
    });
    render();
  };

  const updateMeter = (i) => {
    const m = meterInfo(hooks[i].text, parseFloat(el.rate.value));
    const b = $("m-" + i);
    if (b) { b.className = "hk-meter " + m.c; b.textContent = m.t; }
  };

  const render = () => {
    const rate = parseFloat(el.rate.value);
    el.head.style.display = "flex";
    el.area.innerHTML = "";

    hooks.forEach((item, i) => {
      const m = meterInfo(item.text, rate);
      const card = document.createElement("article");
      card.className = "hk-card";
      card.innerHTML = `
        <div class="hk-card-top">
          <span class="hk-tag">${item.fw.label}</span>
          <span class="hk-meter ${m.c}" id="m-${i}">${m.t}</span>
        </div>
        <textarea class="hk-editor" id="ed-${i}" aria-label="Edit hook"></textarea>
        <div class="hk-cue"><strong>Intonasi:</strong> ${item.fw.intonation}<br><strong>Visual 3 Detik:</strong> ${item.vis}</div>
        <div class="hk-acts">
          <button type="button" class="hk-btn hk-btn-play" data-a="play" data-i="${i}">▶ Putar Suara</button>
          <button type="button" class="hk-btn" data-a="var" data-i="${i}">↻ Variasi</button>
          <button type="button" class="hk-btn" data-a="copy" data-i="${i}">Salin</button>
          <button type="button" class="hk-btn" data-a="studio" data-i="${i}">Studio TTS ↗</button>
          <button type="button" class="hk-btn" data-a="save" data-i="${i}">★ Simpan</button>
        </div>
        <audio class="hk-audio" id="au-${i}" controls></audio>
      `;
      const ed = card.querySelector("#ed-" + i);
      ed.value = item.text;
      ed.addEventListener("input", () => { hooks[i].text = ed.value; updateMeter(i); });
      el.area.appendChild(card);
    });
  };

  const playAudio = async (i, btn) => {
    if (activeIdx === i) return stopAudio();
    stopAudio();

    const raw = hooks[i]?.text?.trim();
    if (!raw) return toast("Teks hook kosong.");
    const spoken = DB.normalizeForTTS(raw);
    const rate = parseFloat(el.rate.value);
    const card = btn.closest(".hk-card");

    if (el.mode.value === "edge_api" && CONFIG.apiEndpoint) {
      try {
        activeIdx = i;
        card.classList.add("speaking");
        btn.classList.add("active");
        btn.textContent = "⏳ Merender...";
        const pct = Math.round((rate - 1) * 100);
        const res = await fetch(CONFIG.apiEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: spoken, voice: el.voice.value, rate: `${pct >= 0 ? "+" : ""}${pct}%` })
        });
        if (!res.ok) throw new Error(res.status);
        const url = URL.createObjectURL(await res.blob());
        blobUrls.push(url);
        const au = $("au-" + i);
        au.src = url;
        au.style.display = "block";
        activeAudio = au;
        btn.textContent = "■ Stop";
        au.onended = stopAudio;
        await au.play();
        return;
      } catch {
        toast("API TTS sibuk, dialihkan ke Browser TTS.");
        stopAudio();
      }
    } else if (el.mode.value === "edge_api") {
      toast("Endpoint API belum diisi — pakai Browser TTS.");
    }

    if (!("speechSynthesis" in window)) return toast("Browser tidak mendukung TTS.");
    const u = new SpeechSynthesisUtterance(spoken);
    u.lang = "id-ID";
    u.rate = rate;
    const idV = voices.find((v) => /id[-_]ID/i.test(v.lang)) || voices.find((v) => /indones/i.test(v.name));
    if (idV) u.voice = idV;

    activeIdx = i;
    card.classList.add("speaking");
    btn.classList.add("active");
    btn.textContent = "■ Stop";
    u.onend = u.onerror = stopAudio;
    speechSynthesis.speak(u);
  };

  const getFavs = () => { try { return JSON.parse(localStorage.getItem(CONFIG.storageKey) || "[]"); } catch { return []; } };
  const renderFavs = () => {
    const list = getFavs();
    el.savedSec.style.display = list.length ? "block" : "none";
    el.savedList.innerHTML = "";
    list.forEach((txt, idx) => {
      const row = document.createElement("div");
      row.className = "hk-saved-row";
      const sp = document.createElement("span");
      sp.textContent = txt;
      const box = document.createElement("div");
      box.style.cssText = "display:flex;gap:5px;flex-shrink:0;";
      const cp = document.createElement("button");
      cp.className = "hk-chip"; cp.textContent = "Salin";
      cp.onclick = () => { navigator.clipboard?.writeText(txt); toast("Favorit disalin!"); };
      const dl = document.createElement("button");
      dl.className = "hk-chip"; dl.textContent = "×";
      dl.onclick = () => {
        localStorage.setItem(CONFIG.storageKey, JSON.stringify(getFavs().filter((_, k) => k !== idx)));
        renderFavs();
      };
      box.append(cp, dl); row.append(sp, box); el.savedList.appendChild(row);
    });
  };

  el.gen.onclick = () => generate(false);
  el.shuffleAll.onclick = () => generate(true);
  el.topic.onkeydown = (e) => { if (e.key === "Enter") generate(false); };
  el.rate.oninput = () => {
    el.rateVal.textContent = parseFloat(el.rate.value).toFixed(2) + "x";
    hooks.forEach((_, i) => updateMeter(i));
  };
  $("quickChips").onclick = (e) => {
    const b = e.target.closest(".hk-chip");
    if (b) { el.topic.value = b.dataset.t; generate(false); }
  };
  el.area.onclick = (e) => {
    const b = e.target.closest("button[data-a]");
    if (!b) return;
    const i = +b.dataset.i, a = b.dataset.a, it = hooks[i];
    if (!it) return;
    if (a === "play") playAudio(i, b);
    else if (a === "var") {
      const pool = it.fw.tpl[el.tone.value] || it.fw.tpl.santai;
      it.vIdx = (it.vIdx + 1) % pool.length;
      it.text = pool[it.vIdx].replace(/\{t\}/g, cleanTopic(el.topic.value));
      $("ed-" + i).value = it.text;
      updateMeter(i);
    } else if (a === "copy") {
      navigator.clipboard?.writeText(it.text); toast("Hook disalin!");
    } else if (a === "studio") {
      window.open(`${CONFIG.ttsStudioUrl}?text=${encodeURIComponent(it.text)}`, "_blank");
    } else if (a === "save") {
      const list = getFavs();
      if (list.includes(it.text)) return toast("Sudah ada di favorit.");
      list.unshift(it.text);
      localStorage.setItem(CONFIG.storageKey, JSON.stringify(list.slice(0, 20)));
      renderFavs(); toast("Tersimpan di favorit!");
    }
  };
  el.clearSaved.onclick = () => { localStorage.removeItem(CONFIG.storageKey); renderFavs(); toast("Favorit dibersihkan."); };
  renderFavs();
})();
                  
