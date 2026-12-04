#!/usr/bin/env node
// Turm für call/ und projects/: sieben Platten (Call 2024) und darüber zwei Platten (Consolidation Call 2026).
// Geometrie aus ~/.claude/skills/wmew-subpage/scripts/projects.js (tower), hier um die zwei Konsortien erweitert.
// Ersetzt nur die beiden <svg class="tw …"> in call/index.html und projects/index.html. Aufruf: node scripts/tower.js
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');

const P = [ // Call 2024, von unten nach oben
  {nr:'001', ac:'SevereME/CFS', eur:99752}, {nr:'002', ac:'CSF genetics', eur:99797}, {nr:'003', ac:'ME/CFSabs', eur:99426},
  {nr:'004', ac:'degranulateME', eur:99992}, {nr:'007', ac:'MetaRole', eur:99982}, {nr:'016', ac:'GlycoExplore', eur:99946},
  {nr:'018', ac:'OxMRI', eur:96550}
];
const C = [ // Consolidation Call 2026, von unten nach oben; from = Projekt aus dem Call 2024, auf dem es aufbaut
  {nr:'003', ac:'Wielscher', t:'Rare variants and epigenome', eur:999169, from:'002'},
  {nr:'004', ac:'Haider', t:'Treatment response', eur:999930, from:'018'}
];
const eur = n => '€ ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const TOT = P.reduce((a, p) => a + p.eur, 0), CTOT = C.reduce((a, p) => a + p.eur, 0);
const f1 = v => +v.toFixed(1);
const TXT = [
  {t:'ME/CFS 2024 – Understanding ME/CFS', l:['Call 2024 · since 01/2025 · € 695,445.','Each slab is one project, up to','€ 100,000 for 12 to 15 months.']},
  {t:'ME/CFS Consolidation Call 2026', l:[`${eur(CTOT)} · two consortia.`,'Awarded 10/2026, start 2027.','Each builds on a project below.']}
];

// Turm seit 25.11.2026 nach Grafik 42/43 (Canvas „WMEW Grafiken 11.25“): ein abgerundetes Kästchen pro Projekt,
// Höhe = Betrag, keine 3-D-Platten, keine Prozent; Gruppensumme rechts daneben (wie 33).
// mode 'proj': Projekte dunkelblau (verlinkt), Konsortien hellgrau ohne Link. mode 'call': Konsortien grün (verlinkt), Projekte hellgrau (verlinkt).
function tower(desk, mode, hP, hC, pid) {
  const call = mode === 'call';
  const W = desk ? 1088 : 331;
  const K = desk ? W / 827 : W / 316, LS = 18 * K, SS = (desk ? 15 : 13) * K;   // Schriftgröße in SVG-Einheiten (schmalstes Fenster)
  const U = desk ? 25 : 20;            // Einheiten je € 100,000 (Computer 1 = € 4,000, Handy 1 = € 5,000)
  const w = desk ? 250 : 74, r = desk ? 22 : 16, rp = desk ? 8 : 6;
  const gC = desk ? 6 : 5, gP = desk ? 6 : 4, gap = desk ? 18 : 44, top = 2;
  const nx = w + (desk ? 24 : 16);     // Beginn der Namen
  const sx = W;                        // Summen rechtsbündig
  const yc = [], ys = [];
  // projects/ seit 04.12.2026 umgedreht (ihr Wunsch): oben 001–018, darunter Wielscher, Haider. call/ unverändert.
  const flip = !call;
  let yy, conTop, conBottom, pTop, bottom;
  if (!flip) {
    yy = conTop = top;
    for (let i = C.length - 1; i >= 0; i--) { const hh = C[i].eur / 100000 * U; yc[i] = [yy, hh]; yy += hh + gC; }
    conBottom = yy - gC;
    yy = pTop = conBottom + gap;
    for (let i = P.length - 1; i >= 0; i--) { const hh = P[i].eur / 100000 * U; ys[i] = [yy, hh]; yy += hh + gP; }
    bottom = yy - gP;
  } else {
    yy = pTop = top + (desk ? 0 : 26);  // Handy: Platz für die Projektsumme über den Projekten
    for (let i = 0; i < P.length; i++) { const hh = P[i].eur / 100000 * U; ys[i] = [yy, hh]; yy += hh + gP; }
    const pBottom = yy - gP;
    yy = conTop = pBottom + (desk ? gap : 18);
    for (let i = 0; i < C.length; i++) { const hh = C[i].eur / 100000 * U; yc[i] = [yy, hh]; yy += hh + gC; }
    conBottom = bottom = yy - gC;
    var projBottom = pBottom;
  }
  let h = '';
  const rect = (y, hh, cls, rr) => `<rect class="bx ${cls}" x="0" y="${f1(y)}" width="${w}" height="${f1(hh)}" rx="${rr}"/>`;
  const label = (y, hh, nr, name) => `<text class="pl tx-s" x="${f1(nx)}" y="${f1(y + hh / 2 + SS * .36)}"><tspan class="lt">${nr}</tspan><tspan dx="${f1(SS * .5)}">${name}</tspan></text>`;
  P.forEach((p, i) => {
    const [y, hh] = ys[i];
    h += `<a class="slab" href="${hP}${p.nr}/" aria-label="Project ME-CFS24-${p.nr}, ${p.ac}, ${eur(p.eur)}"><title>ME-CFS24-${p.nr} ${p.ac} · ${eur(p.eur)}</title>${rect(y, hh, 'p', rp)}${label(y, hh, p.nr, p.ac)}</a>`;
  });
  C.forEach((c, i) => {
    const [y, hh] = yc[i];
    const inner = `${rect(y, hh, 'c', r)}<text class="pl tx-l" x="${f1(nx)}" y="${f1(y + hh / 2 + LS * .36)}">${c.ac}</text><text class="tx tx-s" x="${f1(nx)}" y="${f1(y + hh / 2 + LS * .36 + SS * 1.3)}">${c.nr} · 2026</text>`;
    h += call ? `<a class="slab" href="${hC}${c.nr}/" aria-label="Consortium ME-CFS-CC26-${c.nr}, ${c.ac}, ${c.t}, ${eur(c.eur)}"><title>ME-CFS-CC26-${c.nr} ${c.ac} · ${eur(c.eur)}</title>${inner}</a>` : `<g class="blk">${inner}</g>`;
  });
  // Gruppensummen rechts: Betrag groß (18 px), Callname klein darunter
  const sum = (ym, big, name) => `<text class="tot tx-l" x="${sx}" y="${f1(ym)}" text-anchor="end">${big}</text><text class="tx tx-s" x="${sx}" y="${f1(ym + SS * 1.4)}" text-anchor="end">${name}</text>`;
  h += sum(conTop + (conBottom - conTop) / 2 + LS * .3, eur(CTOT), desk ? 'ME/CFS Consolidation Call 2026' : 'Consolidation Call 2026');
  const pEnd = flip ? projBottom : bottom;
  if (desk) h += sum(pTop + (pEnd - pTop) / 2 - SS * .4, eur(TOT), 'ME/CFS 2024 · 7 PROJECTS');
  else { // Handy: Summe in der Lücke über den Projekten, sonst stößt sie an die Namen
    const yb = pTop - 12;
    h += `<text class="tx tx-s" x="${f1(nx)}" y="${f1(yb)}">ME/CFS 2024 · 7 PROJECTS</text><text class="tot tx-l" x="${sx}" y="${f1(yb)}" text-anchor="end">${eur(TOT)}</text>`;
  }
  const H = bottom + 4;
  return `<svg data-fit class="tw ${desk ? 'dk' : 'ph'}${call ? ' call' : ''}" viewBox="0 0 ${W} ${f1(H)}" aria-hidden="true">` + h + '</svg>';
}

const list = (hP, hC, call) => [...(call ? C : []).map(c => `          <li><a class="bk" href="${hC}${c.nr}/"><span class="n">${c.nr}</span><span class="t">${c.ac}</span><span class="a">${eur(c.eur)}</span></a></li>`),
  ...P.map(p => `          <li><a class="bk" href="${hP}${p.nr}/"><span class="n">${p.nr}</span><span class="t">${p.ac}</span><span class="a">${eur(p.eur)}</span></a></li>`)].join('\n');
const AL = {
  call: 'A tower of boxes, each as high as its amount: on top, two large green boxes for the Consolidation Call, € 1,999,099 for two consortia awarded in October 2026: 004 Haider, building on project 018, and 003 Wielscher, building on project 002. Below, seven small grey boxes, the exploratory projects they build on, € 695,445. Each box links to its page.',
  proj: 'A tower of boxes, each as high as its amount: seven small blue boxes, one per exploratory project from 001 to 018, about € 100,000 each, € 695,445 in total. Below them, two large grey boxes, Wielscher and Haider, for the two consortia of the Consolidation Call, € 1,999,099. Each project box links to its page.'
};
for (const [file, mode, hP, hC, pid] of [['call/index.html', 'call', '../projects/', '', 'hc'], ['projects/index.html', 'proj', '', '../call/', 'hp']]) {
  const f = path.join(ROOT, file);
  let s = fs.readFileSync(f, 'utf8');
  s = s.replace(/<svg (?:data-fit )?class="tw ph[\s\S]*?<\/svg>(?=\s*<svg (?:data-fit )?class="tw dk)/, () => tower(false, mode, hP, hC, pid));
  s = s.replace(/<svg (?:data-fit )?class="tw dk[\s\S]*?<\/svg>(?=\s*<figcaption)/, () => tower(true, mode, hP, hC, pid + 'd'));
  s = s.replace(/(<figure class="tower" aria-label=")[^"]*/, (m, a) => a + AL[mode]);
  s = s.replace(/(<figcaption class="tl">\s*<ul>\n)[\s\S]*?(\n\s*<\/ul>)/, (m, a, b) => a + list(hP, hC, mode === 'call') + b);
  fs.writeFileSync(f, s);
}
console.log('Turm neu: call/, projects/');
