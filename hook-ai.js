window.HOOK_AI = {
  PROXY_URL: "https://api-giing.vercel.app/api/chat",
  _cache: new Map(),

  async fetchWithTimeout(url, opts = {}, ms = 16000) {
    const ctrl = new AbortController();
    const id = setTimeout(() => ctrl.abort(), ms);
    try {
      return await fetch(url, { ...opts, signal: ctrl.signal });
    } finally {
      clearTimeout(id);
    }
  },

  async searchWebKnowledge(query) {
    try {
      const q = encodeURIComponent(query.split(/\s+/).slice(0, 4).join(" "));
      const url = `https://id.wikipedia.org/w/api.php?action=query&list=search&srsearch=${q}&srlimit=1&utf8=1&format=json&origin=*`;
      const res = await this.fetchWithTimeout(url, {}, 2400);
      if (!res.ok) return "";
      const hit = (await res.json())?.query?.search?.[0];
      if (!hit) return "";
      return `${hit.title}: ${hit.snippet.replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').trim()}...`;
    } catch {
      return "";
    }
  },

  buildPrompt(info, tone, webFact) {
    return [
      "Buat strategi & 5 hook viral 3 detik (14-22 kata, bahasa Indonesia natural siap ucap TTS, tanpa emoji berlebihan) untuk konten TikTok/Reels/Shorts.",
      `Topik pengguna: "${info.raw}"`,
      `Subjek inti: "${info.subject}" | Masalah utama: "${info.problem}"`,
      `Niche: ${info.niche} | Gaya bahasa: ${tone}`,
      webFact ? `Konteks riset web: ${webFact}` : "",
      "Urutan 5 pola WAJIB: 1. Kontradiksi, 2. Rahasia, 3. Kesalahan Fatal, 4. Bukti & Solusi Cepat, 5. Call-Out Personal.",
      'Balas HANYA JSON murni: {"audience":"...","emotion":"...","angle":"...","hooks":[{"label":"...","text":"...","intonation":"...","visual":"...","script":"[HOOK 0-3 DTK]\\n...\\n\\n[ISI 3 POIN]\\n1. ...\\n2. ...\\n3. ...\\n\\n[CTA]\\n..."}]}'
    ].filter(Boolean).join("\n");
  },

  async callParallelProxy(prompt, cfg) {
    const headers = { "Content-Type": "application/json" };
    if (cfg.aiKey && cfg.aiKey.trim().startsWith("sk-")) {
      headers.Authorization = "Bearer " + cfg.aiKey.trim();
    }
    const res = await this.fetchWithTimeout(this.PROXY_URL, {
      method: "POST",
      headers,
      body: JSON.stringify({ prompt })
    }, 18000);

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.data?.hooks?.length) {
      throw new Error(data.error || "Proxy HTTP " + res.status);
    }
    return data;
  },

  async generate(rawTopic, niche, tone, cfg) {
    const DB = window.HOOK_DB;
    const cacheKey = [rawTopic.toLowerCase(), niche, tone, cfg.aiProvider, !!cfg.useWeb].join("|");
    if (this._cache.has(cacheKey)) {
      return { ...this._cache.get(cacheKey), fromCache: true };
    }

    const info = DB.analyzeTopic(rawTopic, niche);
    const localBackup = DB.buildLocalPack(info, tone, "");

    // Jalankan riset web & AI proxy secara paralel bila bukan mode lokal
    const webPromise = cfg.useWeb ? this.searchWebKnowledge(info.subject) : Promise.resolve("");

    let aiResult = null;
    let aiNote = "";

    if (cfg.aiProvider !== "local") {
      // Ambil riset web dulu maksimal 2,4 detik agar masuk ke konteks AI
      const webFact = await webPromise;
      try {
        const prompt = this.buildPrompt(info, tone, webFact);
        aiResult = await this.callParallelProxy(prompt, cfg);
      } catch (err) {
        aiNote = err.message;
      }

      if (aiResult && aiResult.data) {
        const d = aiResult.data;
        // Pastikan selalu 5 hook utuh (jika AI kurang dari 5, lengkapi otomatis dari lokal)
        const finalHooks = [];
        for (let i = 0; i < 5; i++) {
          const h = d.hooks[i] || localBackup[i];
          finalHooks.push({
            label: h.label || localBackup[i].label,
            text: String(h.text || localBackup[i].text).trim(),
            intonation: h.intonation || localBackup[i].intonation,
            visual: h.visual || localBackup[i].visual,
            script: h.script || localBackup[i].script,
            by: h.by || (aiResult.providers?.[0] || "AI")
          });
        }

        const out = {
          engine: `${aiResult.mode}: ${(aiResult.providers || ["AI"]).join(" + ")}${webFact ? " + Riset Web" : ""}`,
          info: {
            ...info,
            audience: d.audience || info.audience,
            emotion: d.emotion || info.emotion,
            angle: d.angle || `Pembeda langsung untuk atasi ${info.problem}`
          },
          webFact,
          hooks: finalHooks
        };
        this._cache.set(cacheKey, out);
        return out;
      }

      // Fallback cerdas jika server Vercel belum aktif / limit — TETAP tampil 5 hook lengkap!
      const localWithWeb = DB.buildLocalPack(info, tone, webFact);
      return {
        engine: `Penalaran Lokal Cerdas${webFact ? " + Riset Web" : ""} (Info server: ${aiNote || "offline"})`,
        info: { ...info, angle: `Pembeda langsung untuk atasi ${info.problem}` },
        webFact,
        hooks: localWithWeb
      };
    }

    const webFact = await webPromise;
    return {
      engine: `Mode Cepat Lokal (0 ms)${webFact ? " + Riset Web" : ""}`,
      info: { ...info, angle: `Pembeda langsung untuk atasi ${info.problem}` },
      webFact,
      hooks: DB.buildLocalPack(info, tone, webFact)
    };
  }
};
