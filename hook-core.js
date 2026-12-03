(() => {
  "use strict";

  const CFG = {
    // Isi URL API Edge-TTS milikmu (misal Vercel / HF)
    // Ekspektasi: POST JSON { text, voice, rate } -> audio/mpeg
    apiEndpoint: "",
    ttsStudioUrl: "https://giing.mobie.in/text-to-speech",
    favKey: "giing_hooks_fav_v2"
  };

  const DB = window.HOOK_DB;
  const $ = (id) => document.getElementById(id);
  const statusEl = $("hkStatus");

  if (!DB || !$("hkApp")) {
    if (statusEl) {
      statusEl.textContent = "Data Hook Gagal Dimuat";
      statusEl.className = "hk-pill hk-pill-err";
    }
    return;
  }

  window.__HK_READY__ = true;
  if (statusEl) {
    statusEl.textContent = "Engine Siap • Hybrid";
    statusEl.className = "hk-pill hk-pill-ok";
  }

  const el = {
    topic: $("hkTopic"), niche: $("hkNiche"), tone: $("hkTone"), plat: $("hkPlat"),
    mode: $("hkMode"), voice: $("hkVoice"), rate: $("hkRate"), rateVal: $("hkRateVal"),
    gen: $("hkGen"), shufAll: $("hkShufAll"), rHead: $("hkRHead"), res: $("hkResults"),
    favBox: $("hkFavBox"), favList: $("hkFavList"), favClr: $("hkFavClear"), toast: $("hkToast")
  };

  let hooks = [], activeAudio = null, activeIdx = null, voices = [], blobUrls = [];

  const syncVoices = () => {
    if ("speechSynthesis" in window) voices = window.speechSynthesis.getVoices();
  };
  syncVoices();
  if ("speechSynthesis" in window) window.speechSynthesis.onvoiceschanged = syncVoices;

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

  const meterInfo = (txt, rate) => {
    const words = txt.trim().split(/\s+/).filter(Boolean).length;
    const sec = +(words / (2.55 * rate)).toFixed(1);
    if (sec < 1.8) return { c: "wn", t: `${words} kata • ~${sec} dtk (Singkat)` };
    if (sec <= 4.3) return { c: "ok", t: `${words} kata • ~${sec} dtk (Ideal)` };
    if (sec <= 5.5) return { c: "wn", t: `${words} kata • ~${sec} dtk (Agak panjang)` };
    return { c: "er", t: `${words} kata • ~${sec} dtk (Pangkas!)` };
  };

  const stopAudio = () => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    if (activeAudio) { activeAudio.pause(); activeAudio = null; }
    el.res.querySelectorAll(".hk-card.is-play").forEach((c) => c.classList.remove("is-play"));
    el.res.querySelectorAll(".hk-btn-p.on").forEach((b) => {
      b.classList.remove("on");
      b.textContent = "▶ Putar Suara";
    });
    activeIdx = null;
  };

  const revokeBlobs = () => {
    blobUrls.forEach((u) => URL.revokeObjectURL(u));
    blobUrls = [];
  };

  const generate = (shuffle = false) => {
    const topic = cleanTopic(el.topic.value);
    if (!topic) { toast("Isi topik kasar kontenmu dulu!"); el.topic.focus(); return; }
    stopAudio();
    revokeBlobs();

    const tone = el.tone.value;
    const vis = DB.visuals[el.niche.value] || DB.visuals.umum;
    const pTip = DB.platforms[el.plat.value] || DB.platforms.tiktok;

    hooks = DB.frameworks.map((fw, i) => {
      const pool = fw.tpl[tone] || fw.tpl.santai;
      const prev = hooks[i]?.vIdx ?? -1;
      let vIdx = shuffle ? (prev + 1) % pool.length : Math.floor(Math.random() * pool.length);
      if (vIdx === prev) vIdx = (vIdx + 1) % pool.length;
      return { fw, vis, pTip, vIdx, text: pool[vIdx].replace(/\{t\}/g, topic) };
    });
    render();
  };

  const updateMeter = (i) => {
    const m = meterInfo(hooks[i].text, parseFloat(el.rate.value));
    const badge = $("hkm-" + i);
    if (badge) { badge.className = "hk-met " + m.c; badge.textContent = m.t; }
  };

  const render = () => {
    const rate = parseFloat(el.rate.value);
    el.rHead.style.display = "flex";
    el.res.innerHTML = "";

    hooks.forEach((it, i) => {
      const m = meterInfo(it.text, rate);
      const card = document.createElement("article");
      card.className = "hk-card";
      card.innerHTML = `
        <div class="hk-ctop">
          <span class="hk-tag">${it.fw.label}</span>
          <span class="hk-met ${m.c}" id="hkm-${i}">${m.t}</span>
        </div>
        <textarea class="hk-ed" id="hke-${i}" aria-label="Edit teks hook ${i + 1}"></textarea>
        <div class="hk-cue">
          <strong>Intonasi:</strong> ${it.fw.intonation}<br>
          <strong>Visual 3 Detik:</strong> ${it.vis}<br>
          <strong>Pacing:</strong> ${it.pTip}
        </div>
        <div class="hk-acts">
          <button type="button" class="hk-btn hk-btn-p" data-a="play" data-i="${i}">▶ Putar Suara</button>
          <button type="button" class="hk-btn" data-a="var" data-i="${i}">↻ Variasi</button>
          <button type="button" class="hk-btn" data-a="copy" data-i="${i}">Salin Teks</button>
          <button type="button" class="hk-btn" data-a="studio" data-i="${i}">Studio TTS ↗</button>
          <button type="button" class="hk-btn" data-a="save" data-i="${i}">★ Simpan</button>
        </div>
        <div class="hk-au-wrap" id="hkaw-${i}">
          <audio class="hk-au" id="hka-${i}" controls></audio>
          <a class="hk-dl" id="hkdl-${i}" download="hook-${i + 1}.mp3">⬇ Download Audio MP3</a>
        </div>
      `;
      const ed = card.querySelector("#hke-" + i);
      ed.value = it.text;
      ed.addEventListener("input", () => { hooks[i].text = ed.value; updateMeter(i); });
      el.res.appendChild(card);
    });
  };

  const playAudio = async (i, btn) => {
    if (activeIdx === i) return stopAudio();
    stopAudio();

    const raw = hooks[i]?.text?.trim();
    if (!raw) return toast("Teks hook masih kosong.");
    const spoken = DB.normalizeForTTS(raw);
    const rate = parseFloat(el.rate.value);
    const card = btn.closest(".hk-card");

    if (el.mode.value === "edge_api" && CFG.apiEndpoint) {
      try {
        activeIdx = i;
        card.classList.add("is-play");
        btn.classList.add("on");
        btn.textContent = "⏳ Merender...";
        const pct = Math.round((rate - 1) * 100);
        const res = await fetch(CFG.apiEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: spoken, voice: el.voice.value, rate: `${pct >= 0 ? "+" : ""}${pct}%` })
        });
        if (!res.ok) throw new Error(res.status);
        const url = URL.createObjectURL(await res.blob());
        blobUrls.push(url);
        const wrap = $("hkaw-" + i), au = $("hka-" + i), dl = $("hkdl-" + i);
        au.src = url;
        dl.href = url;
        wrap.style.display = "block";
        activeAudio = au;
        btn.textContent = "■ Stop";
        au.onended = stopAudio;
        await au.play();
        return;
      } catch {
        toast("API Edge-TTS sibuk — dialihkan ke Browser TTS.");
        stopAudio();
      }
    } else if (el.mode.value === "edge_api") {
      toast("API Edge-TTS belum diisi — pakai Browser TTS dulu.");
    }

    if (!("speechSynthesis" in window)) return toast("Browser ini tidak mendukung TTS.");
    const u = new SpeechSynthesisUtterance(spoken);
    u.lang = "id-ID";
    u.rate = rate;
    const idV = voices.find((v) => /id[-_]ID/i.test(v.lang)) || voices.find((v) => /indones/i.test(v.name));
    if (idV) u.voice = idV;

    activeIdx = i;
    card.classList.add("is-play");
    btn.classList.add("on");
    btn.textContent = "■ Stop";
    u.onend = u.onerror = stopAudio;
    window.speechSynthesis.speak(u);
  };

  const getFavs = () => {
    try { return JSON.parse(localStorage.getItem(CFG.favKey) || "[]"); }
    catch { return []; }
  };

  const renderFavs = () => {
    const list = getFavs();
    el.favBox.style.display = list.length ? "block" : "none";
    el.favList.innerHTML = "";
    list.forEach((txt, idx) => {
      const row = document.createElement("div");
      row.className = "hk-fav-r";
      const sp = document.createElement("span");
      sp.textContent = txt;
      const box = document.createElement("div");
      box.style.cssText = "display:flex;gap:6px;flex-shrink:0;";
      const cp = document.createElement("button");
      cp.type = "button"; cp.className = "hk-chip"; cp.textContent = "Salin";
      cp.onclick = () => { navigator.clipboard?.writeText(txt); toast("Favorit disalin!"); };
      const dl = document.createElement("button");
      dl.type = "button"; dl.className = "hk-chip"; dl.textContent = "×";
      dl.setAttribute("aria-label", "Hapus favorit");
      dl.onclick = () => {
        localStorage.setItem(CFG.favKey, JSON.stringify(getFavs().filter((_, k) => k !== idx)));
        renderFavs();
      };
      box.append(cp, dl);
      row.append(sp, box);
      el.favList.appendChild(row);
    });
  };

  el.gen.onclick = () => generate(false);
  el.shufAll.onclick = () => generate(true);
  el.topic.onkeydown = (e) => { if (e.key === "Enter") generate(false); };
  el.rate.oninput = () => {
    el.rateVal.textContent = parseFloat(el.rate.value).toFixed(2) + "x";
    hooks.forEach((_, i) => updateMeter(i));
  };
  $("hkChips").onclick = (e) => {
    const b = e.target.closest(".hk-chip");
    if (b) { el.topic.value = b.dataset.t; generate(false); }
  };
  el.res.onclick = (e) => {
    const b = e.target.closest("button[data-a]");
    if (!b) return;
    const i = +b.dataset.i, a = b.dataset.a, it = hooks[i];
    if (!it) return;
    if (a === "play") playAudio(i, b);
    else if (a === "var") {
      const pool = it.fw.tpl[el.tone.value] || it.fw.tpl.santai;
      it.vIdx = (it.vIdx + 1) % pool.length;
      it.text = pool[it.vIdx].replace(/\{t\}/g, cleanTopic(el.topic.value));
      $("hke-" + i).value = it.text;
      updateMeter(i);
    } else if (a === "copy") {
      navigator.clipboard?.writeText(it.text); toast("Hook disalin!");
    } else if (a === "studio") {
      window.open(`${CFG.ttsStudioUrl}?text=${encodeURIComponent(it.text)}`, "_blank", "noopener");
    } else if (a === "save") {
      const list = getFavs();
      if (list.includes(it.text)) return toast("Sudah ada di favorit.");
      list.unshift(it.text);
      localStorage.setItem(CFG.favKey, JSON.stringify(list.slice(0, 20)));
      renderFavs(); toast("Tersimpan di favorit!");
    }
  };
  el.favClr.onclick = () => { localStorage.removeItem(CFG.favKey); renderFavs(); toast("Favorit dikosongkan."); };
  window.addEventListener("beforeunload", () => { stopAudio(); revokeBlobs(); });

  renderFavs();
})();
