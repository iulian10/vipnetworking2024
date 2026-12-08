/* Agentul 007 · HARTA-CREIER (stilul F) — același desen în program și pe site.
   Inel de progres în centru, ramuri fine, cartonașe cu pictograme; puncte = pașii etapei.
   Programul o încarcă din ui/harta.js, site-ul din /harta.js (același fișier). */
"use strict";
(function () {
  const sv = (p, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 1.6}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  /* pictograme în linie: lupă, cheie, pachet, terminal, carte, colac, card, plic, plus */
  const PIC = [
    '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5l2 2 3.5-4"/>',
    '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2 2M14 9l2 2"/>',
    '<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
    '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M7.5 9.5l2.5 2.2-2.5 2.2M12.5 15h4.5"/>',
    '<path d="M4 5.5c3-1 5.5-1 8 1 2.5-2 5-2 8-1v13c-3-1-5.5-1-8 1-2.5-2-5-2-8-1z"/><path d="M12 6.5v13"/>',
    '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M6.3 6.3l3.2 3.2M17.7 6.3l-3.2 3.2M6.3 17.7l3.2-3.2M17.7 17.7l-3.2-3.2"/>',
    '<rect x="3" y="6" width="18" height="12.5" rx="2.5"/><path d="M3 10h18M6.5 15h4"/>',
    '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>'
  ];
  const LOCK = sv('<rect x="6" y="11" width="12" height="9" rx="2.2"/><path d="M8.6 11V8.6a3.4 3.4 0 0 1 6.8 0V11"/>', 1.7);
  const OK = sv('<path d="M5.5 12.5l4 4L18.5 7.5"/>', 2.4);
  const CHEV = sv('<path d="M9 5l7 7-7 7"/>', 2.2);
  const SPIN = sv('<path d="M12 4a8 8 0 1 1-7.4 5"/>', 2.2);
  const BANG = sv('<path d="M12 6.5v7M12 17.3v.2"/>', 2.6);
  const BACK = sv('<path d="M15 5l-7 7 7 7"/>', 2.2);

  /* etapele programului; n = câți pași are fiecare */
  const ETAPE = [
    { id: "verificare", t: "Verificare", A: "Verificarea", a: "verificarea", ic: 0, n: 6 },
    { id: "activare", t: "Activare", A: "Activarea", a: "verificarea", ic: 1, n: 2 },
    { id: "instalare", t: "Instalare", A: "Instalarea", a: "activarea", ic: 2, n: 6 },
    { id: "agent", t: "Agentul", A: "Agentul", a: "instalarea", ic: 3, n: 2 },
    { id: "curs", t: "Cursul", A: "Cursul", a: "conectarea agentului", ic: 4, n: 7 },
    { id: "ajutor", t: "Ajutor", A: "Ajutorul", ic: 5, help: true, n: 3 }
  ];
  const NS = 5;
  const TOTAL = ETAPE.slice(0, NS).reduce((s, e) => s + e.n, 0);
  /* fin(i) = etapa i e terminată (deschide următoarea) */
  const finStd = d => i => d[i] >= ETAPE[i].n;
  const stare = (i, d, fin = finStd(d)) => ETAPE[i].help ? "help" : d[i] >= ETAPE[i].n ? "done" : (i === 0 || fin(i - 1)) ? "cur" : "lock";
  const col = s => ({ done: "var(--verde)", cur: "var(--aur)", help: "var(--verde)", fail: "var(--rosu)" })[s] || "var(--lock)";

  function ring(cx, cy, R, c, big, u) {
    const sw = big ? 10 : 8, C = 2 * Math.PI * R, off = C * (1 - Math.max(c.pct, .004));
    const f = big ? 48 : 34;
    return `<g class="ring">
     <circle cx="${cx}" cy="${cy}" r="${R + sw / 2 + 12}" fill="none" stroke="var(--cer)" stroke-opacity=".07"/>
     <circle cx="${cx}" cy="${cy}" r="${R + sw / 2 + 3}" fill="url(#gD${u})" filter="url(#fS${u})"/>
     <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--pista)" stroke-width="${sw}"/>
     <circle class="arc" cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="url(#gR${u})" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${off}" style="--C:${C}" transform="rotate(-90 ${cx} ${cy})"/>
     <text x="${cx}" y="${cy - f * .62}" text-anchor="middle" font-size="${big ? 13.5 : 11}" font-weight="500" fill="var(--mut)">${c.top}</text>
     <text x="${cx}" y="${cy + f * .36}" text-anchor="middle" font-size="${f}" font-weight="600" letter-spacing="-1.5" fill="var(--cer)">${c.big}</text>
     <text x="${cx}" y="${cy + f * .36 + (big ? 22 : 17)}" text-anchor="middle" font-size="${big ? 13.5 : 11}" font-weight="500" fill="var(--mut)">${c.bot}</text></g>`;
  }
  /* fiecare hartă are culorile ei (id unic): o hartă ascunsă nu mai „fură” gradientul celorlalte */
  const DEFS = u => `<defs>
  <linearGradient id="gR${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f927a"/><stop offset="1" stop-color="#2b624d"/></linearGradient>
  <radialGradient id="gD${u}" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#fffefb"/><stop offset="1" stop-color="#f6f0e4"/></radialGradient>
  <filter id="fS${u}" x="-40%" y="-40%" width="180%" height="190%"><feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#5a4320" flood-opacity=".16"/><feDropShadow dx="0" dy="1" stdDeviation="1" flood-color="#5a4320" flood-opacity=".14"/></filter>
  </defs>`;
  function dots(k, ox, oy, s, it) {
    const m = it.leaves || 0; if (!m) return "";
    const per = m > 6 ? Math.ceil(m / 2) : m, rows = Math.ceil(m / per);
    let out = `<g class="dt" style="--i:${k}">`;
    for (let j = 0; j < m; j++) {
      const r = Math.floor(j / per), q = j % per, x = ox + s * (18 + q * 11), y = oy + (rows > 1 ? (r ? 6 : -6) : 0);
      const st = j < it.ld ? "done" : j === it.lh ? "here" : it.lf === j ? "fail" : it.state === "help" ? "help" : "lock";
      if (st === "done") out += `<circle cx="${x}" cy="${y}" r="3.6" fill="var(--verde)"/>`;
      else if (st === "here") out += `<g class="here"><circle cx="${x}" cy="${y}" r="3.6" fill="var(--aur)"/></g>`;
      else if (st === "fail") out += `<circle cx="${x}" cy="${y}" r="3.6" fill="var(--rosu)"/>`;
      else out += `<circle cx="${x}" cy="${y}" r="3.1" fill="none" stroke="${st === "help" ? "var(--verde)" : "#c2b79f"}" stroke-width="1"/>`;
    }
    return out + "</g>";
  }
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function lab(it, k, x, y, w, h) {
    const btn = it.go || it.act;
    const tag = btn ? "button" : "div";
    const ico = it.state === "done" ? OK : it.state === "fail" ? BANG : it.state === "lock" && it.go ? LOCK : it.ic != null ? sv(PIC[it.ic], 1.6) : `<span class="nr">${it.no}</span>`;
    const go = btn ? `<span class="go">${it.state === "lock" ? "" : CHEV}</span>` : "";
    let attr = "";
    if (it.go) attr = ` type="button" data-go="${it.go}"${it.state === "lock" ? ` aria-disabled="true" data-lock="${it.idx}"` : ""}`;
    else if (it.act) attr = ` type="button" data-act="${it.act}"`;
    if (it.id) attr += ` id="${it.id}"`;
    if (it.full) attr += ` title="${esc(it.full)}"`;
    return `<${tag} class="lab ${it.state}${it.pas ? " pas" : ""}${it.unl ? " unl" : ""}"${attr} style="--i:${k};left:${x}px;top:${y}px;width:${w}px;height:${h}px"><span class="ico">${ico}</span><span class="tx"><b>${esc(it.t)}</b><small>${esc(it.sub)}</small></span>${go}</${tag}>`;
  }
  function branch(it, k, dd) {
    const s = it.state, on = s !== "lock";
    return `<path class="br${it.unl ? " unl" : ""}"${on ? ' pathLength="1"' : ""} style="--i:${k}" d="${dd}" fill="none" stroke="${col(s)}" stroke-width="${on ? 1.6 : 1.2}" stroke-linecap="round"${on ? "" : ' stroke-dasharray="1 6"'}/>`;
  }
  /* pe lat: inelul în centru, ramuri stânga-dreapta; pe îngust: inelul sus, tulpină, cartonașe alternante */
  function drawMap(el, items, c, o = {}) {
    const W = el.clientWidth; if (!W) return;
    let br = "", ds = "", html = "";
    const u = "-" + (el.id || "h");
    if (W >= 760) {
      const R = o.R || 86, pw = o.pw || 236, ph = o.ph || 66, sp = o.sp || 120, dx = Math.min(o.dx || 312, W * .3);
      const nr = Math.ceil(items.length / 2), nl = items.length - nr, rows = Math.max(nr, nl);
      const H = Math.max(2 * R + (o.pad || 190), (rows - 1) * sp + ph + (o.padR || 110)), cx = W / 2, cy = H / 2;
      el.style.height = H + "px";
      items.forEach((it, k) => {
        const right = k < nr, s = right ? 1 : -1, kk = right ? k : k - nr, cnt = right ? nr : nl;
        const y = right ? cy + (kk - (cnt - 1) / 2) * sp : cy + ((cnt - 1) / 2 - kk) * sp;
        const x = cx + s * dx, ex = x - s * pw / 2, ox = x + s * pw / 2;
        const a = Math.atan2(y - cy, ex - cx), sx = cx + Math.cos(a) * (R + 30), sy = cy + Math.sin(a) * (R + 30);
        br += branch(it, k, `M${sx} ${sy}C${sx + (ex - sx) * .6} ${sy} ${ex - (ex - sx) * .45} ${y} ${ex} ${y}`);
        ds += dots(k, ox, y, s, it);
        html += lab(it, k, x - pw / 2, y - ph / 2, pw, ph);
      });
      el.querySelector("svg").innerHTML = DEFS(u) + br + ds + ring(cx, cy, R, c, true, u);
    } else {
      const ph = W < 600, R = ph ? 56 : 62, cx = W / 2, cy = R + 30, g = 22, side = (W - g) / 2;
      const nw = Math.min(260, side), lh = 62, y0 = cy + R + 62, step = 76, last = y0 + (items.length - 1) * step;
      el.style.height = (last + 44) + "px";
      let lastOn = -1; items.forEach((it, k) => { if (it.state !== "lock" && it.state !== "help") lastOn = k; });
      br += `<line x1="${cx}" y1="${cy + R + 22}" x2="${cx}" y2="${last}" stroke="var(--lock)" stroke-width="1.2" stroke-dasharray="1 6" stroke-linecap="round"/>`;
      if (lastOn >= 0) br += `<line x1="${cx}" y1="${cy + R + 22}" x2="${cx}" y2="${y0 + lastOn * step}" stroke="var(--verde)" stroke-width="1.6" stroke-linecap="round"/>`;
      items.forEach((it, k) => {
        const s = k % 2 ? 1 : -1, y = y0 + k * step, x = cx + s * (g / 2 + nw / 2);
        br += `<circle cx="${cx}" cy="${y}" r="3.4" fill="${col(it.state)}"/>`;
        html += lab(it, k, x - nw / 2, y - lh / 2, nw, lh);
      });
      el.querySelector("svg").innerHTML = DEFS(u) + br + ring(cx, cy, R, c, false, u);
    }
    el.querySelector(".nodes").innerHTML = html;
  }

  /* harta mare: cele 6 etape. o.fix = doar desen (site), o.unl = etapa abia deschisă, o.fin, o.sub(i, s) */
  function itemsHarta(d, o = {}) {
    const fin = o.fin || finStd(d);
    return ETAPE.map((e, i) => {
      const s = stare(i, d, fin), m = e.n;
      let sub = s === "help" ? "Oricând" : s === "done" ? "Gata" : s === "lock" ? `Închis · ${m} pași` : d[i] === 0 ? "Deschis acum" : `Pasul ${d[i] + 1} din ${m}`;
      if (o.sub) sub = o.sub(i, s, sub);
      return { t: e.t, no: i + 1, idx: i, ic: e.ic, state: s, sub, go: o.fix ? null : e.id, leaves: m, ld: e.help ? 0 : Math.min(d[i], m), lh: s === "cur" && d[i] < m ? d[i] : -1, unl: !o.fix && i === o.unl };
    });
  }
  function cHarta(d) {
    const g = d.slice(0, NS).reduce((s, v, i) => s + Math.min(v, ETAPE[i].n), 0);
    return { top: g >= TOTAL ? "toți cei" : "pasul", big: g >= TOTAL ? TOTAL : g + 1, bot: g >= TOTAL ? "pași, gata" : "din " + TOTAL, pct: g / TOTAL };
  }

  window.HARTA = { sv, PIC, LOCK, OK, CHEV, SPIN, BANG, BACK, ETAPE, NS, TOTAL, stare, finStd, drawMap, itemsHarta, cHarta, esc };
})();
