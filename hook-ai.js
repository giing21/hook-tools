window.HOOK_AI = {
  async fetchWithTimeout(url, opts = {}, ms = 12000) {
    const ctrl = new AbortController();
    const id = setTimeout(() => ctrl.abort(), ms);
    try {
      const res = await fetch(url, { ...opts, signal: ctrl.signal });
      clearTimeout(id);
      return res;
    } catch (e) {
      clearTimeout(id);
      throw e;
    }
  },

  // Riset fakta singkat otomatis dari Wikipedia Indonesia (CORS bebas, 0 API key)
  async searchWebKnowledge(query) {
    try {
      const q = encodeURIComponent(query.split(/\s+/).slice(0, 4).join(" "));
      const url = `https://id.wikipedia.org/w/api.php?action=query&list=search&srsearch=${q}&srlimit=1&utf8=1&format=json&origin=*`;
      const res = await this.fetchWithTimeout(url, {}, 2600);
      if (!res.ok) return "";
      const data = await res.json();
      const hit = data?.query?.search?.[0];
      if (!hit) return "";
      const snip = hit.snippet.replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').trim();
      return `${hit.title}: ${snip}...`;
    } catch {
      return "";
    }
  },

  buildPrompt(info, tone, webFact) {
    return [
      "Kamu adalah pakar viral copywriting TikTok/Reels/Shorts Indonesia kelas atas.",
      `Topik pengguna: "${info.raw}"`,
      `Subjek inti: "${info.subject}" | Masalah utama: "${info.problem}"`,
      `Niche: ${info.niche} | Gaya bahasa: ${tone}`,
      webFact ? `Referensi konteks web: ${webFact}` : "",
      "Tugas: Buat analisis singkat dan 5 hook psikologis 3 detik (maksimal 16-22 kata per hook, bahasa Indonesia natural siap ucap TTS, tanpa emoji berlebihan).",
      "Pola wajib berurutan: 1. Kontradiksi, 2. Rahasia, 3. Kesalahan Fatal, 4. Bukti/Solusi Cepat, 5. Call-Out Personal.",
      'Balas HANYA JSON valid dengan format persis: {"audience":"...","emotion":"...","angle":"...","hooks":[{"label":"...","text":"...","intonation":"...","visual":"...","script":"[HOOK]\\n...\\n[ISI]\\n...\\n[CTA]\\n..."}]}'
    ].filter(Boolean).join("\n");
  },

  extractJSON(rawText) {
    const cleaned = (rawText || "").replace(/```json|```/gi, "").trim();
    const s = cleaned.indexOf("{");
    const e = cleaned.lastIndexOf("}");
    if (s === -1 || e === -1) throw new Error("Format JSON AI tidak valid");
    const parsed = JSON.parse(cleaned.slice(s, e + 1));
    if (!Array.isArray(parsed.hooks) || parsed.hooks.length < 3) throw new Error("Jumlah hook kurang");
    return parsed;
  },

  async runCloudAI(prompt, cfg) {
    const provider = cfg.aiProvider || "pollinations";

    // Mode 1: Gratis Tanpa API Key (Pollinations OpenAI-compatible)
    if (provider === "pollinations") {
      const res = await this.fetchWithTimeout("https://text.pollinations.ai/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            { role: "system", content: "Kamu adalah mesin JSON generator hook viral berbahasa Indonesia. Balas hanya JSON murni." },
            { role: "user", content: prompt }
          ],
          model: "openai",
          jsonMode: true
        })
      }, 14000);
      if (!res.ok) throw new Error("Pollinations HTTP " + res.status);
      return this.extractJSON(await res.text());
    }

    // Mode 2: Groq Free-Tier API Key (Llama 3.3 70B - Super Cepat)
    if (provider === "groq" && cfg.aiKey) {
      const res = await this.fetchWithTimeout("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + cfg.aiKey.trim()
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          temperature: 0.8,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: "Jawab hanya JSON valid berbahasa Indonesia." },
            { role: "user", content: prompt }
          ]
        })
      }, 12000);
      if (!res.ok) throw new Error("Groq HTTP " + res.status);
      const data = await res.json();
      return this.extractJSON(data?.choices?.[0]?.message?.content);
    }

    // Mode 3: Google AI Studio Free Key (Gemini 2.0/2.5 Flash)
    if (provider === "gemini" && cfg.aiKey) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(cfg.aiKey.trim())}`;
      const res = await this.fetchWithTimeout(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.8 }
        })
      }, 12000);
      if (!res.ok) throw new Error("Gemini HTTP " + res.status);
      const data = await res.json();
      const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      return this.extractJSON(txt);
    }

    throw new Error("Key AI belum diisi");
  },

  async generate(rawTopic, niche, tone, cfg) {
    const DB = window.HOOK_DB;
    const info = DB.analyzeTopic(rawTopic, niche);
    const webFact = cfg.useWeb ? await this.searchWebKnowledge(info.subject) : "";

    if (cfg.aiProvider !== "local") {
      try {
        const prompt = this.buildPrompt(info, tone, webFact);
        const aiRes = await this.runCloudAI(prompt, cfg);
        return {
          engine: cfg.aiProvider === "pollinations" ? "AI Cloud Gratis (No-Key) + Riset Web" : `AI ${cfg.aiProvider.toUpperCase()} Pro`,
          info: {
            ...info,
            audience: aiRes.audience || info.audience,
            emotion: aiRes.emotion || info.emotion,
            angle: aiRes.angle || "Sudut pandang pembeda 3 detik"
          },
          webFact,
          hooks: aiRes.hooks.slice(0, 5).map((h, idx) => ({
            label: h.label || `Hook Psikologis #${idx + 1}`,
            text: (h.text || "").trim(),
            intonation: h.intonation || "Ucapkan lantang dengan jeda tegas di awal.",
            visual: h.visual || DB.visuals[info.niche] || DB.visuals.umum,
            script: h.script || `Hook: ${h.text}`
          }))
        };
      } catch (err) {
        console.warn("AI Cloud fallback ke lokal:", err.message);
      }
    }

    return {
      engine: "Penalaran Semantik Lokal (0 ms • Anti-Limit)",
      info: { ...info, angle: `Pembeda langsung untuk atasi ${info.problem}` },
      webFact,
      hooks: DB.buildLocalPack(info, tone, webFact)
    };
  }
};
      
