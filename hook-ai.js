window.HOOK_AI = {
  PROXY_URL: "https://api-giing.vercel.app/api/chat",
  _cache: new Map(),

  async fetchWithTimeout(url, opts = {}, ms = 16000) {
    const ctrl = new AbortController();
    const id = setTimeout(() => ctrl.abort(), ms);
    try { return await fetch(url, { ...opts, signal: ctrl.signal }); }
    finally { clearTimeout(id); }
  },

  // Riset fakta Wikipedia HANYA untuk topik faktual/edukasi (skip otomatis untuk vlog/makan santai)
  async searchWebKnowledge(info) {
    const DB = window.HOOK_DB;
    if (!info.allowWiki) return "";
    const kws = DB.extractKeywords(info.raw).filter(w => w.length >= 4);
    if (!kws.length) return "";
    try {
      const q = encodeURIComponent(kws.slice(0, 3).join(" "));
      const url = `https://id.wikipedia.org/w/api.php?action=query&list=search&srsearch=${q}&srlimit=3&utf8=1&format=json&origin=*`;
      const res = await this.fetchWithTimeout(url, {}, 2000);
      if (!res.ok) return "";
      const list = (await res.json())?.query?.search || [];
      for (const hit of list) {
        const snip = (hit.snippet || "").replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').trim();
        if (DB.isRelevantFact(info.raw, hit.title, snip)) {
          return `${hit.title}: ${snip}...`;
        }
      }
      return "";
    } catch { return ""; }
  },

  buildPrompt(info, tone, webFact) {
    return [
      "TUGAS: Bedah maksud dan nuansa asli topik pengguna, lalu buat 5 hook viral Indonesia berdaya retensi tinggi (target skor viral 80-92/100).",
      `Topik pengguna: "${info.raw}"`,
      `Nuansa/Vibe: ${info.vibe === "sensory_vlog" ? "Vlog Santai / Kuliner / POV Relatable (JANGAN pakai gaya ceramah bisnis atau kata '90% orang gagal'!)" : "Solusi Praktis / Edukasi / Jualan"}`,
      `Niche: ${info.niche} | Platform: ${info.platform.name} (${info.platform.style}) | Gaya: ${tone}`,
      webFact ? `Fakta terverifikasi: ${webFact}` : "",
      "ATURAN KETAT WAJIB DIIKUTI:",
      "1. PANJANG SETIAP HOOK WAJIB 9-14 KATA SAJA (tepat 2.8-4.2 detik saat diucapkan TTS, JANGAN kepanjangan!).",
      "2. Gunakan kosakata kreator Indonesia yang natural, tajam, memicu rasa ingin tahu/emosi/sensorik (misal: ternyata, jujur, rahasia, POV, nagih, stop, jangan skip, 3 langkah, dll).",
      "3. Buat 5 variasi pola berbeda yang 100% nyambung dengan konteks topik pengguna.",
      "4. Sertakan 10 hashtag Indonesia yang spesifik dan relevan dalam array 'hashtags'.",
      "5. Di setiap hook, buat script praktis (Hook + Jembatan + 3 Poin konkret + CTA komentar).",
      'Balas HANYA JSON murni: {"intent_summary":"...","audience":"...","emotion":"...","angle":"...","hashtags":["#tag1","#tag2"],"hooks":[{"label":"...","text":"9-14 kata","intonation":"...","visual":"...","script":"[HOOK]\\n...\\n\\n[ISI]\\n1. ...\\n2. ...\\n3. ...\\n\\n[CTA]\\n..."}]}'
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

  // CPU Optimizer: pastikan durasi ideal & hashtag lengkap di setiap script
  refineHookItem(h, fallback, tags) {
    let text = String(h?.text || fallback.text).trim().replace(/^["']|["']$/g, "");
    let script = String(h?.script || fallback.script).trim();
    if (!script.includes("#")) script += `\n\nHashtag: ${tags.join(" ")}`;
    return {
      label: h?.label || fallback.label,
      text,
      intonation: h?.intonation || fallback.intonation,
      visual: h?.visual || fallback.visual,
      script,
      hashtags: tags,
      by: h?.by || fallback.by
    };
  },

  async generate(rawTopic, niche, tone, platform, cfg) {
    const DB = window.HOOK_DB;
    const t0 = performance.now();
    const cacheKey = [rawTopic.toLowerCase(), niche, tone, platform, cfg.aiProvider, !!cfg.useWeb].join("|");
    if (this._cache.has(cacheKey)) {
      return { ...this._cache.get(cacheKey), fromCache: true, elapsed: "0.01s" };
    }

    const info = DB.analyzeTopic(rawTopic, niche, platform);
    const webFact = cfg.useWeb ? await this.searchWebKnowledge(info) : "";
    const localPack = DB.buildLocalPack(info, tone, webFact);

    if (cfg.aiProvider !== "local") {
      try {
        const prompt = this.buildPrompt(info, tone, webFact);
        const aiRes = await this.callParallelProxy(prompt, cfg);
        const d = aiRes.data;
        const smartTags = DB.buildHashtags(info, d.hashtags || []);

        const finalHooks = [];
        for (let i = 0; i < 5; i++) {
          finalHooks.push(this.refineHookItem(d.hooks[i], localPack[i], smartTags));
        }

        const out = {
          engine: `${aiRes.mode}: ${(aiRes.providers || ["AI"]).join(" + ")} + CPU Predictor`,
          elapsed: ((performance.now() - t0) / 1000).toFixed(2) + "s",
          info: {
            ...info,
            intentSummary: d.intent_summary || "",
            audience: d.audience || info.audience,
            emotion: d.emotion || info.emotion,
            angle: d.angle || info.angle
          },
          webFact,
          hashtags: smartTags,
          hooks: finalHooks
        };
        this._cache.set(cacheKey, out);
        return out;
      } catch (err) {
        return {
          engine: `Hybrid Smart KB v5 (Info AI: ${err.message.slice(0, 60)})`,
          elapsed: ((performance.now() - t0) / 1000).toFixed(2) + "s",
          info, webFact, hashtags: DB.buildHashtags(info), hooks: localPack
        };
      }
    }

    return {
      engine: `Mode Cepat Lokal CPU v5 (0 ms)`,
      elapsed: ((performance.now() - t0) / 1000).toFixed(2) + "s",
      info, webFact, hashtags: DB.buildHashtags(info), hooks: localPack
    };
  }
};
