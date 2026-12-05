window.GS = window.GS || {};
window.GS.REH = {
  active: false,

  injectCSS() {
    if (document.getElementById("hkReCss")) return;
    const s = document.createElement("style");
    s.id = "hkReCss";
    s.textContent = [
      ".hk-mode-tabs{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:12px}",
      ".hk-mtab{padding:8px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.12);background:#1a2338;color:#94a3b8;font-size:.78rem;font-weight:700;cursor:pointer}",
      ".hk-mtab.on{background:rgba(34,211,238,.16);border-color:#22d3ee;color:#67e8f9}",
      ".hk-mtab.re.on{background:rgba(244,63,94,.18);border-color:#fb7185;color:#fecdd3}",
      ".hk-re-sub{display:none;margin-bottom:10px;padding:9px;border-radius:10px;background:rgba(244,63,94,.08);border:1px dashed rgba(251,113,133,.4);font-size:.75rem;color:#fecdd3}",
      ".hk-re-sub.on{display:block}",
      ".hk-oto-box{background:linear-gradient(180deg,rgba(244,63,94,.13),#131a2a);border:1px solid rgba(251,113,133,.45);border-radius:14px;padding:12px;margin-bottom:12px;font-size:.77rem;color:#e2e8f0}",
      ".hk-oto-list{margin:6px 0 0 16px;padding:0;color:#fecdd3}"
    ].join("");
    document.head.appendChild(s);
  },

  mountUI(ta) {
    this.injectCSS();
    const panel = ta?.closest(".hk-panel");
    if (!panel || document.getElementById("hkModeTabs")) return;

    const tabs = document.createElement("div");
    tabs.id = "hkModeTabs";
    tabs.className = "hk-mode-tabs";
    tabs.innerHTML =
      '<button type="button" class="hk-mtab on" data-m="new">⚡ Buat Hook Baru</button>' +
      '<button type="button" class="hk-mtab re" data-m="re">🩺 Bedah Video Sepi</button>';
    panel.prepend(tabs);

    const sub = document.createElement("div");
    sub.id = "hkReSub";
    sub.className = "hk-re-sub";
    sub.innerHTML =
      '<div style="margin-bottom:6px;"><b>Mode Re-Hooker:</b> Tempel kalimat 3 detik pertama dari videomu yang sepi, mesin akan mencari titik bocornya &amp; membuat 5 pembuka baru.</div>' +
      '<select id="hkReViews"><option value="200">Mentok di bawah 300 views (Bocor Detik 1)</option><option value="1000">Mentok 300–1.000 views (Retensi Lemah)</option><option value="5000">Mentok 1K–5K views (Kurang Interaksi)</option></select>';
    tabs.insertAdjacentElement("afterend", sub);

    tabs.onclick = e => {
      const b = e.target.closest("[data-m]"); if (!b) return;
      this.active = b.dataset.m === "re";
      tabs.querySelectorAll(".hk-mtab").forEach(x => x.classList.remove("on"));
      b.classList.add("on");
      sub.classList.toggle("on", this.active);

      const lbl = document.querySelector('label[for="topicInput"]');
      const btn = document.getElementById("generateBtn");
      if (this.active) {
        if (lbl) lbl.innerHTML = '1. Tempel Kalimat Pembuka Video Lama <small>(3 detik awal yang sepi)</small>';
        ta.placeholder = 'Contoh: "Halo guys kali ini aku mau bahas jual followers murah banget di tiktok..."';
        if (btn) btn.textContent = "🩺 Bedah Kebocoran & Buat 5 Re-Hook";
      } else {
        if (lbl) lbl.innerHTML = '1. Topik / Tempel Konteks Lengkap <small id="hkCharCnt">(Support multi-baris &amp; Inggris/ID)</small>';
        ta.placeholder = "Tulis topik singkat ATAU tempel teks/pengumuman lengkap (Inggris/Indonesia)...";
        if (btn) btn.textContent = "⚡ Buat 5 Hook & Variasi Caption";
      }
    };
  },

  diagnose(oldText, plat) {
    const { VR, OPT } = window.GS;
    const rate = parseFloat(document.getElementById("rateRange")?.value || "1.1");
    const m = VR.predict(oldText, rate, null, plat);
    const low = oldText.toLowerCase();
    const leaks = [];

    if (VR.weakOpen.test(low)) leaks.push("Intro salam/basa-basi di 2 detik awal bikin penonton langsung swipe.");
    if (m.sec > 4.2) leaks.push(`Durasi terlalu panjang (~${m.sec} dtk) — penonton kabur sebelum inti kalimat keluar.`);
    if (OPT && OPT.scan(oldText, plat).length) leaks.push("Mengandung kata rawan limit jangkauan / filter algoritma.");
    if (VR.cliche.test(low)) leaks.push("Struktur terlalu klise/template sehingga terasa hambar di FYP.");
    if (!VR.tension.test(low) && !/[?!]/.test(oldText)) leaks.push("Tidak ada konflik, angka, atau rasa penasaran untuk menahan detik ke-2.");
    if (!leaks.length) leaks.push("Kurang daya henti jempol di 3 kata pertama — perlu sudut pandang lebih tajam.");

    const dropAt = VR.weakOpen.test(low) ? "1,2 detik" : m.sec > 4.5 ? "2,1 detik" : "1,8 detik";
    // Bersihkan intro lemah & kata rawan untuk jadi inti Re-Hook
    let core = oldText;
    if (OPT) {
      core = OPT.sanitize(core, plat).text;
      for (const [re, rep] of OPT.cliches) core = core.replace(re, rep);
    }
    core = core.replace(/^(halo|hai|assalam|selamat|oke|nah|jadi gini|di video kali ini|hari ini)[^,.\n]*[,.\s]*/i, "").trim();
    if (core.length < 4) core = oldText;

    return { oldText, oldScore: m.score, oldSec: m.sec, dropAt, leaks, core, views: document.getElementById("hkReViews")?.value || "200" };
  },

  renderAutopsy(brainEl, oto, newTopScore) {
    let box = document.getElementById("hkOtoBox");
    if (!oto) { if (box) box.style.display = "none"; return; }
    if (!box && brainEl) {
      box = document.createElement("div");
      box.id = "hkOtoBox";
      box.className = "hk-oto-box";
      brainEl.insertAdjacentElement("beforebegin", box);
    }
    if (!box) return;
    const UI = window.GS.UI;
    const gain = newTopScore - oto.oldScore;
    box.style.display = "block";
    box.innerHTML =
      `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">` +
      `<strong style="color:#fda4af;">🩺 Laporan Otopsi Video Sepi (Estimasi Kabur di ${oto.dropAt})</strong>` +
      `<span class="hk-chip" style="border-color:#34d399;color:#6ee7b7;cursor:default;">Skor ${oto.oldScore} → ${newTopScore}/100 (${gain >= 0 ? "+" + gain : gain})</span></div>` +
      `<ul class="hk-oto-list">${oto.leaks.map(x => `<li>${UI.esc(x)}</li>`).join("")}</ul>`;
  }
};

(() => {
  const GS = window.GS;
  if (GS.CTX && GS.CTX.upgradeInput) {
    const origUp = GS.CTX.upgradeInput;
    GS.CTX.upgradeInput = function() {
      const ta = origUp.apply(this, arguments);
      GS.REH.mountUI(ta);
      return ta;
    };
  }
  if (GS.NET && GS.NET.generate) {
    const origGen = GS.NET.generate.bind(GS.NET);
    GS.NET.generate = async function(rawText, niche, tone, plat, mode, hp) {
      if (!GS.REH.active) return origGen(rawText, niche, tone, plat, mode, hp);
      const oto = GS.REH.diagnose(rawText, plat);
      const res = await origGen(oto.core, niche, tone, plat, mode, hp);
      if (res && !res.blocked) {
        res.autopsy = oto;
        res.engine = "🩺 Re-Hooker • " + res.engine;
      }
      return res;
    };
  }
  if (GS.RN && GS.RN.renderAll) {
    const origRn = GS.RN.renderAll;
    GS.RN.renderAll = function(res, ui, hooks, ctx) {
      const r = origRn.apply(this, arguments);
      const top = hooks?.[0] ? GS.VR.predict(hooks[0].text, ctx?.rate || 1.1, res.info, ctx?.plat || "tiktok").score : 80;
      GS.REH.renderAutopsy(ui?.brain, res?.autopsy || null, top);
      return r;
    };
  }
})();
// === AKHIR FILE ===
    
