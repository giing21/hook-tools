window.GS = window.GS || {};
window.GS.TAG = {
  API: "https://api-giing.vercel.app/api/tags",
  GUARD: "gng-hk-26",
  _sel: new Set(), _tags: [], _suggs: [], _busy: false,

  injectCSS() {
    if (document.getElementById("hkTagCss")) return;
    const s = document.createElement("style");
    s.id = "hkTagCss";
    s.textContent =
      "#hkTagTopBtn{padding:5px 11px;border-radius:999px;border:1px solid rgba(56,189,248,.48);background:rgba(56,189,248,.14);color:#7dd3fc;font-size:.72rem;font-weight:700;cursor:pointer;margin-left:6px}" +
      ".hk-tag-box{background:#11192c;border:1px solid rgba(56,189,248,.4);border-radius:14px;padding:12px;margin:12px 0}" +
      ".hk-tag-row{display:flex;gap:6px;margin:8px 0}" +
      ".hk-tag-in{flex:1;min-width:0;background:#09111f;color:#f8fafc;border:1px solid rgba(148,163,184,.32);border-radius:10px;padding:9px 11px;font-size:.82rem;font-family:inherit}" +
      ".hk-tag-sc{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;background:#09111f;border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:9px 11px;margin:8px 0}" +
      ".hk-tag-num{font-size:1.15rem;font-weight:900;color:#34d399;font-family:ui-monospace,monospace}" +
      ".hk-tag-num.mid{color:#fbbf24}.hk-tag-num.low{color:#f87171}" +
      ".hk-tag-grp{margin:8px 0}.hk-tag-gt{font-size:.71rem;font-weight:700;color:#94a3b8;margin-bottom:5px}" +
      ".hk-tag-chips{display:flex;flex-wrap:wrap;gap:6px}" +
      ".hk-tchip{display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border-radius:999px;background:#0b1220;border:1px solid rgba(148,163,184,.3);color:#cbd5e1;font-size:.73rem;font-weight:700;cursor:pointer}" +
      ".hk-tchip.on{background:rgba(16,185,129,.18);border-color:#34d399;color:#a7f3d0}" +
      ".hk-tchip b{font-size:.66rem;padding:1px 5px;border-radius:999px;background:rgba(255,255,255,.08);color:#7dd3fc}" +
      ".hk-tag-sg{font-size:.72rem;color:#cbd5e1;background:#09111f;border-radius:9px;padding:8px 10px;margin:8px 0;line-height:1.5}";
    document.head.appendChild(s);
  },

  guessKeyword() {
    const raw = document.querySelector(".hk-panel textarea")?.value?.trim() || "";
    if (!raw) return "";
    const first = raw.split(/[\n.,!?]/)[0].replace(/[^\w\s#-]/g, " ").replace(/\s+/g, " ").trim();
    return first.split(" ").slice(0, 4).join(" ");
  },

  mountTopBtn() {
    this.injectCSS();
    if (document.getElementById("hkTagTopBtn")) return;
    const host = document.getElementById("hkFavTopBtn")?.parentElement || document.getElementById("hkVltBtn")?.parentElement || document.getElementById("hkClkBar");
    if (!host) return;
    const b = document.createElement("button");
    b.type = "button"; b.id = "hkTagTopBtn"; b.textContent = "🏷️ Riset Tag";
    b.onclick = () => {
      const box = this.ensureBox();
      if (box) {
        const inp = document.getElementById("hkTagIn");
        if (inp && !inp.value.trim()) inp.value = this.guessKeyword();
        box.scrollIntoView({ behavior: "smooth", block: "center" });
        if (inp) inp.focus();
      }
    };
    host.appendChild(b);
  },

  ensureBox() {
    this.injectCSS();
    let box = document.getElementById("hkTagBox");
    if (box) return box;
    const anchor = document.getElementById("hkPkitBox") || document.getElementById("hkAbBox") || document.getElementById("hkCalBox") || document.querySelector(".hk-panel");
    if (!anchor) return null;

    box = document.createElement("div");
    box.id = "hkTagBox";
    box.className = "hk-tag-box";
    box.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
      '  <strong style="font-size:.84rem;color:#7dd3fc;">🏷️ Riset Hashtag &amp; Engagement (Ala TubeBuddy)</strong>' +
      '  <span id="hkTagMode" style="font-size:.67rem;color:#94a3b8;">Data pencarian nyata</span>' +
      '</div>' +
      '<div class="hk-tag-row">' +
      '  <input type="text" id="hkTagIn" class="hk-tag-in" placeholder="Ketik topik, misal: ikan koki oranda / honor of kings" aria-label="Kata kunci riset hashtag">' +
      '  <button type="button" id="hkTagGo" class="hk-btn hk-btn-play" style="min-height:38px;padding:6px 12px;">🔍 Riset</button>' +
      '</div>' +
      '<div id="hkTagOut"></div>';
    anchor.insertAdjacentElement("afterend", box);

    const run = () => this.search();
    document.getElementById("hkTagGo").onclick = run;
    document.getElementById("hkTagIn").onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); run(); } };
    return box;
  },

  async search() {
    if (this._busy) return;
    const inp = document.getElementById("hkTagIn");
    const btn = document.getElementById("hkTagGo");
    const out = document.getElementById("hkTagOut");
    const q = (inp?.value || "").trim();
    if (q.length < 2) return window.GS.UI?.toast("Ketik kata kunci minimal 2 huruf.");

    this._busy = true;
    btn.textContent = "⏳...";
    out.textContent = "Memindai data pencarian & skor engagement...";

    try {
      const res = await fetch(this.API, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Client-Guard": this.GUARD },
        body: JSON.stringify({ q })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal memuat riset.");
      this.paint(data);
    } catch (e) {
      out.textContent = "⚠️ " + (e?.message || "Koneksi terputus. Coba lagi.");
    } finally {
      this._busy = false;
      btn.textContent = "🔍 Riset";
    }
  },

  paint(d) {
    const out = document.getElementById("hkTagOut");
    const md = document.getElementById("hkTagMode");
    if (md) md.textContent = d.mode || "Live Data";
    out.innerHTML = "";

    this._tags = Array.isArray(d.tags) ? d.tags : [];
    this._suggs = Array.isArray(d.suggestions) ? d.suggestions : [];
    this._sel = new Set(this._tags.slice(0, 7).map(x => x.tag));

    const scBox = document.createElement("div");
    scBox.className = "hk-tag-sc";
    const left = document.createElement("div");
    const num = document.createElement("span");
    num.className = "hk-tag-num" + (d.overall_score < 65 ? " low" : d.overall_score < 80 ? " mid" : "");
    num.textContent = `${d.overall_score}/100`;
    const vd = document.createElement("div");
    vd.style.cssText = "font-size:.74rem;font-weight:700;color:#e2e8f0;";
    vd.textContent = d.verdict || "";
    left.append(num, vd);

    const right = document.createElement("div");
    right.style.cssText = "font-size:.7rem;color:#94a3b8;text-align:right;line-height:1.45;";
    right.textContent = d.stats
      ? `Avg Engagement: ${d.stats.avg_er}% • Avg Views: ${Number(d.stats.avg_views || 0).toLocaleString("id-ID")}`
      : "Kombinasi ideal: pilih 5–8 tag (Long-Tail + Niche)";
    scBox.append(left, right);
    out.appendChild(scBox);

    const tiers = [
      ["longtail", "🚀 Peluang Tinggi / Long-Tail (Persaingan Rendah)"],
      ["niche", "🎯 Niche Inti (Relevansi Algoritma)"],
      ["broad", "🔥 Jangkauan Luas (Volume Tinggi)"]
    ];

    const cntSpan = document.createElement("span");
    cntSpan.style.cssText = "font-size:.7rem;color:#a7f3d0;font-weight:700;";
    const updCnt = () => { cntSpan.textContent = `${this._sel.size} dipilih (ideal 5–8)`; };
    updCnt();

    tiers.forEach(([key, label]) => {
      const list = this._tags.filter(x => x.tier === key);
      if (!list.length) return;
      const g = document.createElement("div"); g.className = "hk-tag-grp";
      const gt = document.createElement("div"); gt.className = "hk-tag-gt"; gt.textContent = label;
      const cw = document.createElement("div"); cw.className = "hk-tag-chips";
      list.forEach(item => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "hk-tchip" + (this._sel.has(item.tag) ? " on" : "");
        const t1 = document.createTextNode(item.tag + " ");
        const sc = document.createElement("b");
        sc.textContent = item.er ? `${item.score} • ER ${item.er}%` : String(item.score);
        b.append(t1, sc);
        b.onclick = () => {
          if (this._sel.has(item.tag)) this._sel.delete(item.tag);
          else this._sel.add(item.tag);
          b.classList.toggle("on", this._sel.has(item.tag));
          updCnt();
        };
        cw.appendChild(b);
      });
      g.append(gt, cw);
      out.appendChild(g);
    });

    if (this._suggs.length) {
      const sg = document.createElement("div");
      sg.className = "hk-tag-sg";
      const st = document.createElement("strong");
      st.style.color = "#fde68a";
      st.textContent = "🔎 Yang Asli Dicari Penonton Hari Ini (Bagus untuk Judul/Deskripsi): ";
      sg.append(st, document.createTextNode(this._suggs.join(" • ")));
      out.appendChild(sg);
    }

    const bar = document.createElement("div");
    bar.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:8px;";
    const cpHash = document.createElement("button");
    cpHash.type = "button"; cpHash.className = "hk-btn hk-btn-play"; cpHash.textContent = "📋 Salin Hashtag";
    cpHash.onclick = () => {
      const arr = Array.from(this._sel);
      if (!arr.length) return window.GS.UI?.toast("Pilih minimal 1 hashtag.");
      window.GS.UI?.copyText(arr.join(" "), `🏷️ ${arr.length} hashtag disalin!`);
    };
    const cpYt = document.createElement("button");
    cpYt.type = "button"; cpYt.className = "hk-btn"; cpYt.textContent = "▶️ Tag YouTube (Koma)";
    cpYt.onclick = () => {
      const kw = this._tags.filter(x => this._sel.has(x.tag)).map(x => x.phrase);
      if (!kw.length) return window.GS.UI?.toast("Pilih minimal 1 tag.");
      window.GS.UI?.copyText(kw.join(", "), "▶️ Tag format YouTube Studio disalin!");
    };
    bar.append(cpHash, cpYt, cntSpan);
    out.appendChild(bar);
  },

  attach() {
    this.mountTopBtn();
    const box = this.ensureBox();
    const inp = document.getElementById("hkTagIn");
    if (box && inp) inp.value = this.guessKeyword();
  }
};

(() => {
  const GS = window.GS;
  const boot = () => { GS.TAG.mountTopBtn(); GS.TAG.ensureBox(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(boot, 500));
  else setTimeout(boot, 500);
  window.addEventListener("load", () => setTimeout(boot, 900));
  if (GS.RN && GS.RN.renderAll) {
    const orig = GS.RN.renderAll;
    GS.RN.renderAll = function() {
      const r = orig.apply(this, arguments);
      try { GS.TAG.attach(); } catch {}
      return r;
    };
  }
})();
// === AKHIR FILE ===
        
