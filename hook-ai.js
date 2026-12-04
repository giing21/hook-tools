window.HOOK_AI = {
  ENDPOINT: ["https://", "api-giing", ".vercel.app", "/api/chat"].join(""),
  GUARD: "gng-hk-guard-2026",
  _cache: new Map(),

  async fetchWithTimeout(url, opts = {}, ms = 16000) {
    const ctrl = new AbortController();
    const id = setTimeout(() => ctrl.abort(), ms);
    try { return await fetch(url, { ...opts, signal: ctrl.signal }); }
    finally { clearTimeout(id); }
  },

  async searchContext(info) {
    const DB = window.HOOK_DB;
    if (!info.allowWiki || !DB?.extractKeywords || !DB?.isRelevantFact) return "";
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
        if (DB.isRelevantFact(info.raw, hit.title, snip)) return `${hit.title}: ${snip}...`;
      }
      return "";
    } catch { return ""; }
  },

  refineHook(h, fb, tags) {
    const text = String(h?.text || fb.text).trim().replace(/^["']|["']$/g, "");
    let script = String(h?.script || fb.script).trim();
    if (!script.includes("#") && tags.length) script += `\n\nHashtag: ${tags.join(" ")}`;
    return {
      label: h?.label || fb.label,
      text,
      intonation: h?.intonation || fb.intonation,
      visual: h?.visual || fb.visual,
      script,
      hashtags: tags
    };
  },

  async generate(rawTopic, niche, tone, platform, cfg, honeypotVal = "") {
    const DB = window.HOOK_DB;
    const t0 = performance.now();
    const cacheKey = [rawTopic.toLowerCase(), niche, tone, platform, cfg.mode].join("|");
    if (this._cache.has(cacheKey)) {
      return { ...this._cache.get(cacheKey), fromCache: true, elapsed: "0.01s" };
    }

    const info = DB.analyzeTopic(rawTopic, niche, platform);
    const webFact = cfg.mode !== "local" ? await this.searchContext(info) : "";
    const localPack = DB.buildLocalPack(info, tone, webFact);
    const baseTags = DB.buildHashtags ? DB.buildHashtags(info) : [];

    if (cfg.mode !== "local") {
      try {
        const res = await this.fetchWithTimeout(this.ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Client-Guard": this.GUARD
          },
          body: JSON.stringify({
            topic: rawTopic,
            niche: info.niche,
            tone,
            platform,
            vibe: info.vibe || "problem_solver",
            webFact,
            hp: honeypotVal
          })
        }, 16500);

        const json = await res.json().catch(() => ({}));
        if (res.status === 429 || res.status === 400 || res.status === 403) {
          return { blocked: true, error: json.error || "Permintaan dibatasi sementara." };
        }
        if (!res.ok || !json?.data?.hooks?.length) throw new Error("BUSY");

        const d = json.data;
        const smartTags = DB.buildHashtags ? DB.buildHashtags(info, d.hashtags || []) : baseTags;
        const hooks = [];
        for (let i = 0; i < 5; i++) hooks.push(this.refineHook(d.hooks[i], localPack[i], smartTags));

        const out = {
          engine: json.engine || "Studio Pro",
          elapsed: ((performance.now() - t0) / 1000).toFixed(2) + "s",
          info: {
            ...info,
            intentSummary: d.intent_summary || "",
            audience: d.audience || info.audience,
            emotion: d.emotion || info.emotion,
            angle: d.angle || info.angle
          },
          hashtags: smartTags,
          hooks
        };
        this._cache.set(cacheKey, out);
        return out;
      } catch {
        // Fallback senyap tanpa membocorkan error teknis ke pengunjung
        return {
          engine: "Mode Cepat Studio",
          elapsed: ((performance.now() - t0) / 1000).toFixed(2) + "s",
          info, hashtags: baseTags,
          hooks: localPack.map(h => this.refineHook(h, h, baseTags))
        };
      }
    }

    return {
      engine: "Mode Ringan (Hemat Kuota)",
      elapsed: ((performance.now() - t0) / 1000).toFixed(2) + "s",
      info, hashtags: baseTags,
      hooks: localPack.map(h => this.refineHook(h, h, baseTags))
    };
  }
};
