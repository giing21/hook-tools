window.GS = window.GS || {};
window.GS.RN = {
  safeCopy(txt, msg) {
    const UI = window.GS.UI;
    if (UI && UI.copyText) return UI.copyText(txt, msg);
    if (navigator.clipboard) navigator.clipboard.writeText(String(txt || ""));
    if (UI) UI.toast(msg);
  },

  updateRadar(i, hooks, plat) {
    const box = document.getElementById("rd-" + i);
    const OPT = window.GS.OPT, UI = window.GS.UI;
    if (!box || !OPT || !hooks[i]) return;
    const hits = OPT.scan(hooks[i].text, plat);
    if (!hits.length) { box.classList.remove("on"); box.innerHTML = ""; return; }
    const h = hits[0];
    box.classList.add("on");
    box.innerHTML =
      `<span>🛡 <b>Radar Safe-Word:</b> "${UI.esc(h.bad)}" (${UI.esc(h.reason)})</span>` +
      `<button type="button" class="hk-radar-btn" data-a="safe" data-i="${i}">🛡 Amankan 1-Klik</button>`;
  },

  updateMeta(i, hooks, rate, info, plat) {
    const { VR, PRO } = window.GS;
    if (!VR || !hooks[i]) return;
    const m = VR.predict(hooks[i].text, rate, info, plat);
    const bm = document.getElementById("m-" + i);
    const bs = document.getElementById("s-" + i);
    const vp = document.getElementById("vp-" + i);
    if (bm) { bm.className = "hk-meter " + m.cls; bm.textContent = m.label; }
    if (bs) bs.textContent = `Viral ${m.score}/100`;
    if (vp) {
      vp.innerHTML =
        `<span>📈 Kurva Retensi: <b>Dtk1 ${m.ret.d1}%</b> → <b>Dtk2 ${m.ret.d2}%</b> → <b>Dtk3 ${m.ret.d3}%</b></span>` +
        (PRO ? PRO.svgCurve(m.ret) : `<div class="hk-vb"><i style="width:${m.score}%"></i></div>`);
    }
    this.updateRadar(i, hooks, plat);
    if (PRO) PRO.refreshBattle(hooks, rate, info, plat);
  },

  syncStars(area, hooks, favList) {
    const set = new Set(favList);
    hooks.forEach((h, i) => {
      const b = area.querySelector(`button[data-a="save"][data-i="${i}"]`);
      if (!b) return;
      const on = set.has(h.text.trim());
      b.classList.toggle("saved", on);
      b.textContent = on ? "★ Tersimpan" : "★ Simpan";
    });
  },

  renderFav(ui, favList, onRemove) {
    const UI = window.GS.UI;
    ui.favBox.style.display = favList.length ? "block" : "none";
    ui.favN.textContent = favList.length;
    ui.favL.innerHTML = "";
    favList.forEach((txt, idx) => {
      const row = document.createElement("div"); row.className = "hk-saved-row";
      const sp = document.createElement("span"); sp.textContent = txt;
      const bx = document.createElement("div"); bx.style.cssText = "display:flex;gap:5px;flex-shrink:0;";
      const b1 = document.createElement("button"); b1.className = "hk-chip"; b1.textContent = "🎥"; b1.onclick = () => UI.openTP(txt);
      const b2 = document.createElement("button"); b2.className = "hk-chip"; b2.textContent = "Salin"; b2.onclick = () => this.safeCopy(txt, "Favorit disalin!");
      const b3 = document.createElement("button"); b3.className = "hk-chip"; b3.textContent = "×"; b3.onclick = () => onRemove(idx);
      bx.append(b1, b2, b3); row.append(sp, bx); ui.favL.appendChild(row);
    });
  },

  renderAll(res, ui, hooks, ctx) {
    const { VR, UI, ENG, PRO } = window.GS;
    const tags = res.hashtags || [];
    const platName = res.info.platform ? res.info.platform.name : "TikTok FYP";

    ui.brain.style.display = "block";
    ui.brain.innerHTML =
      `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">` +
      `<strong style="font-size:.8rem;color:#67e8f9;">⚡ ${UI.esc(res.engine)} (${UI.esc(res.elapsed)})</strong>` +
      `<span class="hk-chip" style="cursor:default;">${UI.esc(platName)} • ${UI.esc(res.info.niche.toUpperCase())}</span></div>` +
      (res.info.intentSummary ? `<div style="margin-top:6px;font-size:.76rem;color:#e2e8f0;">🎯 <b>Fokus:</b> ${UI.esc(res.info.intentSummary)}</div>` : "") +
      `<div class="hk-brain-grid">` +
      `<div class="hk-stat"><span>Target Audiens</span><strong>${UI.esc(res.info.audience)}</strong></div>` +
      `<div class="hk-stat"><span>Pemicu Emosi</span><strong>${UI.esc(res.info.emotion)}</strong></div>` +
      `<div class="hk-stat"><span>Sudut Pandang</span><strong>${UI.esc(res.info.angle)}</strong></div></div>` +
      `<div class="hk-tgw">${tags.map(t => `<span class="hk-tgp">${UI.esc(t)}</span>`).join("")}` +
      `<button type="button" id="hkCpTag" class="hk-chip" style="padding:2px 9px;font-size:.7rem;">Salin Hashtag</button>` +
      `<button type="button" id="hkCpAll" class="hk-chip" style="padding:2px 9px;font-size:.7rem;border-color:#34d399;color:#6ee7b7;">📦 Paket Lengkap</button></div>`;

    const cpBtn = document.getElementById("hkCpTag");
    if (cpBtn) cpBtn.onclick = () => this.safeCopy(tags.join(" "), "Hashtag disalin!");
    const allBtn = document.getElementById("hkCpAll");
    if (allBtn && PRO) allBtn.onclick = () => this.safeCopy(PRO.buildBundle(hooks[0], tags), "📦 Paket Lengkap (Hook + Caption + Pinned) disalin!");

    if (ENG) ENG.renderPinned(ui.brain, res.info, ctx.plat);
    if (PRO) PRO.mountBattle(hooks, { rate: ctx.rate, info: res.info, plat: ctx.plat });

    const favSet = new Set(ctx.favList);
    const frag = document.createDocumentFragment();
    ui.head.style.display = "flex";
    ui.area.innerHTML = "";

    hooks.forEach((it, i) => {
      const m = VR.predict(it.text, ctx.rate, res.info, ctx.plat);
      const on = favSet.has(it.text.trim());
      const c = document.createElement("div");
      c.className = "hk-card";
      c.style.contentVisibility = "visible";
      c.innerHTML =
        `<div class="hk-card-top"><span class="hk-tag">${UI.esc(it.label)}</span>` +
        `<div style="display:flex;gap:5px;flex-wrap:wrap;">` +
        `<span class="hk-score" id="s-${i}">Viral ${m.score}/100</span>` +
        `<span class="hk-meter ${m.cls}" id="m-${i}">${m.label}</span></div></div>` +
        `<div class="hk-vp" id="vp-${i}"><span>📈 Kurva Retensi: <b>Dtk1 ${m.ret.d1}%</b> → <b>Dtk2 ${m.ret.d2}%</b> → <b>Dtk3 ${m.ret.d3}%</b></span>` +
        (PRO ? PRO.svgCurve(m.ret) : `<div class="hk-vb"><i style="width:${m.score}%"></i></div>`) + `</div>` +
        `<div class="hk-radar" id="rd-${i}"></div>` +
        `<textarea class="hk-editor" id="ed-${i}"></textarea>` +
        `<div class="hk-cue"><strong>Intonasi:</strong> ${UI.esc(it.intonation)}<br><strong>Visual 3 Detik:</strong> ${UI.esc(it.visual)}</div>` +
        `<div class="hk-script-box" id="sc-${i}"></div>` +
        `<div class="hk-acts">` +
        `<button type="button" class="hk-btn hk-btn-play" data-a="play" data-i="${i}">▶ Putar</button>` +
        `<button type="button" class="hk-btn hk-btn-boost" data-a="boost" data-i="${i}">✨ Pertajam</button>` +
        `<button type="button" class="hk-btn hk-btn-cap" id="cpcap-${i}">📋 Caption</button>` +
        `<button type="button" class="hk-btn" id="abbtn-${i}">⚔️ Adu A/B</button>` +
        `<a class="hk-btn hk-btn-dl" id="dl-${i}">⬇ MP3</a>` +
        `<button type="button" class="hk-btn" data-a="srt" data-i="${i}">⬇ SRT</button>` +
        `<button type="button" class="hk-btn" data-a="script" data-i="${i}">📄 Skrip</button>` +
        `<button type="button" class="hk-btn" data-a="tp" data-i="${i}">🎥 Prompter</button>` +
        `<button type="button" class="hk-btn" data-a="copy" data-i="${i}">Salin</button>` +
        `<button type="button" class="hk-btn" data-a="studio" data-i="${i}">Studio TTS ↗</button>` +
        `<button type="button" class="hk-btn${on ? " saved" : ""}" data-a="save" data-i="${i}">${on ? "★ Tersimpan" : "★ Simpan"}</button></div>` +
        `<audio class="hk-audio" id="au-${i}" controls></audio>`;

      const ed = c.querySelector("#ed-" + i);
      ed.value = it.text;
      ed.oninput = () => ctx.onEdit(i, ed.value);
      c.querySelector("#sc-" + i).textContent = it.script;

      const capBtn = c.querySelector("#cpcap-" + i);
      if (capBtn && PRO) capBtn.onclick = () => this.safeCopy(PRO.cleanCaption(hooks[i], tags), "📋 Caption polos siap posting disalin!");
      const abBtn = c.querySelector("#abbtn-" + i);
      if (abBtn && PRO) abBtn.onclick = () => PRO.focusBattle(i);

      frag.appendChild(c);
    });

    ui.area.appendChild(frag);
    hooks.forEach((_, i) => this.updateRadar(i, hooks, ctx.plat));
  }
};
// === AKHIR FILE ===
    
