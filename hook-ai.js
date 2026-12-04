window.HOOK_AI = {
  PROXY_URL: "https://api-giing.vercel.app/api/chat",
  _cache: new Map(),

  async fetchWithTimeout(url, opts = {}, ms = 16000) {
    const ctrl = new AbortController();
    const id = setTimeout(() => ctrl.abort(), ms);
    try { return await fetch(url, { ...opts, signal: ctrl.signal }); }
    finally { clearTimeout(id); }
  },

  // Riset fakta Wikipedia ID + filter relevansi ketat (anti nyasar)
  async searchWebKnowledge(rawTopic) {
    const DB = window.HOOK_DB;
    const kws = DB.extractKeywords(rawTopic);
    if (!kws.length) return "";
    try {
      const q = encodeURIComponent(kws.slice(0, 3).join(" "));
      const url = `https://id.wikipedia.org/w/api.php?action=query&list=search&srsearch=${q}&srlimit=3&utf8=1&format=json&origin=*`;
      const res = await this.fetchWithTimeout(url, {}, 2200);
      if (!res.ok) return "";
      const list = (await res.json())?.query?.search || [];
      for (const hit of list) {
        const snip = (hit.snippet || "").replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').trim();
        if (DB.isRelevantFact(rawTopic, hit.title, snip)) {
          return `${hit.title}: ${snip}...`;
        }
      }
      return "";
    } catch { return ""; }
  },

  buildPrompt(info, tone, webFact) {
    return [
      "TUGAS: Bedah maksud asli pengguna lalu buat 5 hook viral super spesifik dan relevan.",
      `Input mentah pengguna: "${info.raw}"`,
      `Intent terdeteksi: ${info.intent} | Niche: ${info.niche} | Platform: ${info.platform.name} (${info.platform.style})`,
      `Gaya bahasa: ${tone} | Pain point: ${info.problem}`,
      webFact ? `Fakta web terverifikasi: ${webFact}` : "",
      "ATURAN KETAT:",
      "1. Pahami persis apa yang pengguna inginkan (jangan pakai kata klise/generik seperti 'hasil belum maksimal').",
      "2. SETIAP HOOK WAJIB 11-17 KATA SAJA agar durasi baca tepat 2.5-4.0 detik (Golden Window).",
      "3. Bahasa Indonesia natural siap ucap suara TTS, mengalir alami, tanpa emoji berlebihan.",
      "4. Urutan 5 pola WAJIB: 1. Kontradiksi, 2. Rahasia, 3. Kesalahan Fatal, 4. Bukti & Solusi Cepat, 5. Call-Out Personal.",
      "5. Isi script di setiap hook harus praktis, konkret, sesuai topik nyata pengguna (bukan teori kosong).",
      'Balas HANYA JSON valid: {"intent_summary":"1 kalimat maksud asli user","audience":"...","emotion":"...","angle":"...","hooks":[{"label":"...","text":"11-17 kata","intonation":"...","visual":"...","script":"[HOOK]\\n...\\n\\n[ISI 3 POIN]\\n1. ...\\n2. ...\\n3. ...\\n\\n[CTA]\\n..."}]}'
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
    }, 17000);

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.data?.hooks?.length) {
      throw new Error(data.error || "Proxy HTTP " + res.status);
    }
    return data;
  },

  async generate(rawTopic, niche, tone, platform, cfg) {
    const DB = window.HOOK_DB;
    const t0 = performance.now();
    const cacheKey = [rawTopic.toLowerCase(), niche, tone, platform, cfg.aiProvider, !!cfg.useWeb].join("|");
    if (this._cache.has(cacheKey)) {
      return { ...this._cache.get(cacheKey), fromCache: true, elapsed: "0.01s" };
    }

    const info = DB.analyzeTopic(rawTopic, niche, platform);
    const webFact = cfg.useWeb ? await this.searchWebKnowledge(rawTopic) : "";
    const localBackup = DB.buildLocalPack(info, tone, webFact);

    if (cfg.aiProvider !== "local") {
      try {
        const prompt = this.buildPrompt(info, tone, webFact);
        const aiRes = await this.callParallelProxy(prompt, cfg);
        const d = aiRes.data;

        const finalHooks = [];
        for (let i = 0; i < 5; i++) {
          const h = d.hooks[i] || localBackup[i];
          finalHooks.push({
            label: h.label || localBackup[i].label,
            text: String(h.text || localBackup[i].text).trim(),
            intonation: h.intonation || localBackup[i].intonation,
            visual: h.visual || localBackup[i].visual,
            script: h.script || localBackup[i].script,
            by: h.by || (aiRes.providers?.[0] || "Turbo AI")
          });
        }

        const out = {
          engine: `${aiRes.mode}: ${(aiRes.providers || ["AI"]).join(" + ")}${webFact ? " + Riset Web" : ""}`,
          elapsed: ((performance.now() - t0) / 1000).toFixed(2) + "s",
          info: {
            ...info,
            intentSummary: d.intent_summary || "",
            audience: d.audience || info.audience,
            emotion: d.emotion || info.emotion,
            angle: d.angle || info.angle
          },
          webFact,
          hooks: finalHooks
        };
        this._cache.set(cacheKey, out);
        return out;
      } catch (err) {
        return {
          engine: `Smart KB Lokal (Info AI: ${err.message.slice(0, 65)})`,
          elapsed: ((performance.now() - t0) / 1000).toFixed(2) + "s",
          info, webFact, hooks: localBackup
        };
      }
    }

    return {
      engine: `Mode Cepat Lokal CPU (0 ms)${webFact ? " + Riset Web" : ""}`,
      elapsed: ((performance.now() - t0) / 1000).toFixed(2) + "s",
      info, webFact, hooks: localBackup
    };
  }
};
