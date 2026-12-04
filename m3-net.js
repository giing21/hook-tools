window.GS = window.GS || {};
window.GS.NET = {
  DAILY_LIMIT: 10,
  COOLDOWN: 10,
  API: ["https://", "api-giing", ".vercel.app/api/chat"].join(""),
  TTS: [
    ["https://", "e-tts-giing", ".vercel.app/api/tts"].join(""),
    ["https://", "qebr-giing", ".vercel.app/api/tts"].join("")
  ],
  STUDIO_URL: "https://giing.mobie.in/text-to-speech",
  GUARD: "gng-hk-26",
  _cache: new Map(),

  _today() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; },
  getQuota() {
    try {
      const q = JSON.parse(localStorage.getItem("giing_hk_q") || "{}");
      return q.d === this._today() ? q : { d: this._today(), u: 0 };
    } catch { return { d: this._today(), u: 0 }; }
  },
  useQuota() {
    const q = this.getQuota();
    q.u = Math.min(this.DAILY_LIMIT, q.u + 1);
    try { localStorage.setItem("giing_hk_q", JSON.stringify(q)); } catch {}
    return q;
  },

  validate(raw) {
    const c = String(raw || "").replace(/\s+/g, " ").trim();
    if (!c) return { err: "Masukkan topik konten dulu." };
    if (c.length < 4) return { err: "Topik minimal 4 karakter." };
    if (c.length > 160) return { err: "Topik maksimal 160 karakter." };
    if (/(https?:\/\/|www\.|\.[a-z]{2,4}\/)/i.test(c)) return { err: "Jangan masukkan link di kolom topik." };
    if (/(ignore\s+previous|abaikan\s+instruksi|system\s*prompt|api[_\s-]?key|<\s*script|[<>])/i.test(c)) {
      return { err: "Input tidak diizinkan sistem keamanan." };
    }
    if (/(.)\1{5,}/.test(c)) return { err: "Terdeteksi spam karakter berulang." };
    const w = c.toLowerCase().split(" ");
    if (w.length >= 4 && new Set(w).size === 1) return { err: "Masukkan topik yang jelas." };
    return { text: c };
  },

  async fetchT(url, opts = {}, ms = 15000) {
    const ctrl = new AbortController();
    const id = setTimeout(() => ctrl.abort(), ms);
    try { return await fetch(url, { ...opts, signal: ctrl.signal }); }
    finally { clearTimeout(id); }
  },

  async generate(topic, niche, tone, plat, mode, hp) {
    const KB = window.GS.KB, VR = window.GS.VR;
    const t0 = performance.now();
    const key = [topic.toLowerCase(), niche, tone, plat, mode].join("|");
    if (this._cache.has(key)) return { ...this._cache.get(key), fromCache: true, elapsed: "0.01s" };

    const info = KB.analyze(topic, niche, plat);
    const local = VR.localPack(info);
    const baseTags = KB.tags(info);

    if (mode !== "local") {
      try {
        const res = await this.fetchT(this.API, {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-Client-Guard": this.GUARD },
          body: JSON.stringify({ topic, niche: info.niche, tone, platform: plat, vibe: info.vibe, hp })
        }, 16000);
        const j = await res.json().catch(() => ({}));
        if ([400, 403, 429].includes(res.status)) return { blocked: true, error: j.error || "Permintaan dibatasi sementara." };
        if (!res.ok || !j?.data?.hooks?.length) throw new Error("BUSY");

        const d = j.data;
        const tags = KB.tags(info, d.hashtags || []);
        const hooks = [];
        for (let i = 0; i < 5; i++) {
          const h = d.hooks[i] || local[i];
          let sc = String(h.script || local[i].script).trim();
          if (!sc.includes("#")) sc += `\n\nHashtag: ${tags.join(" ")}`;
          hooks.push({
            label: h.label || local[i].label,
            text: String(h.text || local[i].text).trim().replace(/^["']|["']$/g, ""),
            intonation: h.intonation || local[i].intonation,
            visual: h.visual || local[i].visual,
            script: sc, hashtags: tags
          });
        }
        const out = {
          engine: j.engine || "Studio Pro",
          elapsed: ((performance.now() - t0) / 1000).toFixed(2) + "s",
          info: { ...info, intentSummary: d.intent_summary || "", audience: d.audience || info.audience, emotion: d.emotion || info.emotion, angle: d.angle || info.angle },
          hashtags: tags, hooks
        };
        this._cache.set(key, out);
        return out;
      } catch {}
    }

    return {
      engine: mode === "local" ? "Mode Ringan (Tanpa Kuota)" : "Mode Cepat Studio",
      elapsed: ((performance.now() - t0) / 1000).toFixed(2) + "s",
      info, hashtags: baseTags, hooks: local
    };
  },

  async fetchAudio(text, voice, rateNum) {
    const pct = Math.round((rateNum - 1) * 100);
    const rStr = `${pct >= 0 ? "+" : ""}${pct}%`;
    for (const base of this.TTS) {
      try {
        const r1 = await this.fetchT(base, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, voice, rate: rStr }) }, 12000);
        if (r1.ok && /audio|octet/i.test(r1.headers.get("content-type") || "")) return await r1.blob();
        const r2 = await this.fetchT(`${base}?text=${encodeURIComponent(text)}&voice=${encodeURIComponent(voice)}&rate=${encodeURIComponent(rStr)}`, {}, 12000);
        if (r2.ok && /audio|octet/i.test(r2.headers.get("content-type") || "")) return await r2.blob();
      } catch {}
    }
    throw new Error("BUSY");
  }
};
// === AKHIR FILE ===
      
