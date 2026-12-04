window.HOOK_AI = {
  PROXY_URL: "https://api-giing.vercel.app/api/chat",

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
      const res = await this.fetchWithTimeout(url, {}, 2500);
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
      "Kamu pakar copywriting hook viral TikTok/Reels/Shorts Indonesia.",
      `Topik: "${info.raw}" | Subjek: "${info.subject}" | Masalah: "${info.problem}"`,
      `Niche: ${info.niche} | Gaya bahasa: ${tone}`,
      webFact ? `Konteks fakta web: ${webFact}` : "",
      "Buat 5 hook psikologis 3 detik (14-22 kata, bahasa Indonesia natural siap ucap TTS, tanpa emoji berlebihan) dengan urutan wajib: 1. Kontradiksi, 2. Rahasia, 3. Kesalahan Fatal, 4. Bukti/Solusi Cepat, 5. Call-Out Personal.",
      'Balas HANYA JSON murni tanpa teks tambahan: {"audience":"...","emotion":"...","angle":"...","hooks":[{"label":"...","text":"...","intonation":"...","visual":"...","script":"[HOOK]\\n...\\n[ISI]\\n...\\n[CTA]\\n..."}]}'
    ].filter(Boolean).join("\n");
  },

  extractJSON(rawText) {
    const cleaned = String(rawText || "").replace(/```json|```/gi, "").trim();
    const s = cleaned.indexOf("{");
    const e = cleaned.lastIndexOf("}");
    if (s === -1 || e === -1) throw new Error("Format JSON AI tidak valid");
    const parsed = JSON.parse(cleaned.slice(s, e + 1));
    if (!Array.isArray(parsed.hooks) || parsed.hooks.length < 3) {
      throw new Error("Jumlah hook dari AI kurang");
    }
    return parsed;
  },

  async runProxyAI(prompt, cfg) {
    const headers = { "Content-Type": "application/json" };
    if (cfg.aiKey && cfg.aiKey.trim().startsWith("sk-")) {
      headers.Authorization = "Bearer " + cfg.aiKey.trim();
    }

    const res = await this.fetchWithTimeout(this.PROXY_URL, {
      method: "POST",
      headers,
      body: JSON.stringify({
        jsonMode: true,
        messages: [
          { role: "system", content: "Jawab hanya JSON valid berbahasa Indonesia." },
          { role: "user", content: prompt }
        ]
      })
    }, 18000);

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Proxy HTTP " + res.status);
    return {
      provider: data.provider || "API Giing AI",
      parsed: this.extractJSON(data.content)
    };
  },

  async generate(rawTopic, niche, tone, cfg) {
    const DB = window.HOOK_DB;
    const info = DB.analyzeTopic(rawTopic, niche);
    const webFact = cfg.useWeb ? await this.searchWebKnowledge(info.subject) : "";

    if (cfg.aiProvider !== "local") {
      try {
        const prompt = this.buildPrompt(info, tone, webFact);
        const { provider, parsed } = await this.runProxyAI(prompt, cfg);
        return {
          engine: `${provider}${webFact ? " + Riset Web" : ""}`,
          info: {
            ...info,
            audience: parsed.audience || info.audience,
            emotion: parsed.emotion || info.emotion,
            angle: parsed.angle || "Sudut pandang pembeda 3 detik"
          },
          webFact,
          hooks: parsed.hooks.slice(0, 5).map((h, idx) => ({
            label: h.label || `Hook Psikologis #${idx + 1}`,
            text: String(h.text || "").trim(),
            intonation: h.intonation || "Tekankan kalimat pertama dengan nada tegas.",
            visual: h.visual || DB.visuals[info.niche] || DB.visuals.umum,
            script: h.script || `Hook: ${h.text}`
          }))
        };
      } catch (err) {
        console.warn("Proxy AI fallback ke lokal:", err.message);
      }
    }

    return {
      engine: "Penalaran Semantik Lokal (0 ms • Fallback)",
      info: { ...info, angle: `Pembeda langsung untuk atasi ${info.problem}` },
      webFact,
      hooks: DB.buildLocalPack(info, tone, webFact)
    };
  }
};
