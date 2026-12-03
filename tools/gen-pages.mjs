/**
 * Generates the demo catalogue pages as pure vector SVGs.
 * Visual thumbnails and illustrations are embedded as vector <image> elements
 * (using SVG data URIs so they never rasterise) to showcase image-hover scaling.
 *   node tools/gen-pages.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const W = 800;
const H = 1130;

const C = {
  ink: '#04101f',
  navy: '#08213a',
  navy2: '#0d3357',
  blue: '#1565c0',
  blue2: '#1e88e5',
  sky: '#7cc0f5',
  ice: '#d7ebfb',
  pale: '#eaf3fc',
  paper: '#f7fafd',
  muted: '#5c7f9f',
  line: '#d8e6f2',
  white: '#ffffff',
};

const SANS = 'Helvetica Neue, Helvetica, Arial, sans-serif';
const SERIF = "Georgia, 'Times New Roman', serif";

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function t(x, y, str, o = {}) {
  return `<text x="${x}" y="${y}" font-family="${o.f || SANS}" font-size="${o.s || 16}" font-weight="${o.w || 400}" fill="${o.c || C.ink}" text-anchor="${o.a || 'start'}" letter-spacing="${o.ls || 0}" opacity="${o.op ?? 1}">${esc(str)}</text>`;
}

function rect(x, y, w, h, fill, o = {}) {
  const rx = o.rx ?? 0;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 1}"` : ''} opacity="${o.op ?? 1}"/>`;
}

function circle(cx, cy, r, o = {}) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${o.fill || 'none'}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 1}"` : ''} opacity="${o.op ?? 1}"/>`;
}

function svgPath(d, o = {}) {
  return `<path d="${d}" fill="${o.fill || 'none'}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 1}"` : ''} opacity="${o.op ?? 1}"${o.linecap ? ` stroke-linecap="${o.linecap}"` : ''}/>`;
}

function line(x1, y1, x2, y2, o = {}) {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.c || C.line}" stroke-width="${o.sw || 1}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''} opacity="${o.op ?? 1}"/>`;
}

/**
 * Encodes an inner vector SVG as a data-URI <image> element so it is a genuine
 * SVG <image> node (scales on image hover) while remaining 100% vector.
 */
function svgImage(id, x, y, w, h, innerSvgContent) {
  const full = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${innerSvgContent}</svg>`;
  const uri = `data:image/svg+xml;utf8,${encodeURIComponent(full)}`;
  return `<image id="${id}" data-role="image" x="${x}" y="${y}" width="${w}" height="${h}" href="${uri}" preserveAspectRatio="xMidYMid meet"/>`;
}

function pillButton(id, x, y, w, h, label, o = {}) {
  const bg = o.bg || C.blue;
  const fg = o.fg || '#ffffff';
  const stroke = o.stroke || 'none';
  return `<g id="${id}" data-role="button">
    ${rect(x, y, w, h, bg, { rx: Math.round(h / 2), stroke: stroke !== 'none' ? stroke : undefined, sw: 1.2 })}
    ${t(x + w / 2, y + h / 2 + 4.5, label, { s: o.s || 11.5, w: 700, ls: o.ls ?? 2.5, c: fg, a: 'middle' })}
  </g>`;
}

function grad(id, stops, o = {}) {
  const s = stops
    .map((st) => `<stop offset="${st[0]}" stop-color="${st[1]}" stop-opacity="${st[2] ?? 1}"/>`)
    .join('');
  return `<linearGradient id="${id}" x1="${o.x1 ?? 0}" y1="${o.y1 ?? 0}" x2="${o.x2 ?? 1}" y2="${o.y2 ?? 1}">${s}</linearGradient>`;
}

function radial(id, stops) {
  const s = stops
    .map((st) => `<stop offset="${st[0]}" stop-color="${st[1]}" stop-opacity="${st[2] ?? 1}"/>`)
    .join('');
  return `<radialGradient id="${id}" cx="0.5" cy="0.5" r="0.5">${s}</radialGradient>`;
}

const shell = (n, defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" data-page="${n}">
<defs>${defs}</defs>
${body}
</svg>
`;

/* ------------------------------------------------------------------ pages */

function pageCover() {
  const defs =
    grad('bg', [
      [0, '#04101f'],
      [0.45, '#082a49'],
      [1, '#0a4174'],
    ]) +
    radial('glow', [
      [0, '#7cc0f5', 0.55],
      [1, '#7cc0f5', 0],
    ]);

  const heroArt = `
    <defs>
      ${grad('panel', [[0, '#0d3f6d'], [1, '#1565c0']], { x1: 0, y1: 0, x2: 0.6, y2: 1 })}
      ${grad('mark', [[0, '#7cc0f5'], [1, '#1e88e5']], { x1: 0, y1: 0, x2: 1, y2: 1 })}
    </defs>
    ${rect(0, 0, 632, 444, 'url(#panel)', { rx: 20 })}
    ${circle(506, 128, 184, { stroke: '#bfe0fb', sw: 1, op: 0.28 })}
    ${circle(506, 128, 126, { stroke: '#bfe0fb', sw: 1, op: 0.2 })}
    ${rect(94, 80, 196, 286, 'none', { rx: 98, stroke: '#eaf3fc', sw: 2, op: 0.85 })}
    ${circle(192, 198, 62, { fill: 'url(#mark)' })}
    ${svgPath('M 192 354 L 192 198', { stroke: '#eaf3fc', sw: 2, op: 0.6 })}
    ${t(316, 412, 'COLLECTION 2026', { s: 22, w: 600, a: 'middle', c: '#eaf3fc', ls: 8 })}
  `;

  const body = `
${rect(0, 0, W, H, 'url(#bg)')}
<circle cx="700" cy="130" r="300" fill="url(#glow)"/>
<g id="ornament" data-hotspot="false">
  ${circle(700, 120, 150, { stroke: C.sky, sw: 1, op: 0.35 })}
  ${circle(700, 120, 210, { stroke: C.sky, sw: 1, op: 0.22 })}
  ${circle(700, 120, 270, { stroke: C.sky, sw: 1, op: 0.14 })}
  ${circle(700, 120, 330, { stroke: C.sky, sw: 1, op: 0.08 })}
</g>
<g id="wordmark" data-hotspot="false">
  ${t(W / 2, 290, 'ATLAS', { s: 118, w: 700, a: 'middle', c: '#f2f8fd', ls: 16 })}
  ${line(W / 2 - 150, 326, W / 2 + 150, 326, { c: C.sky, op: 0.5 })}
  ${t(W / 2, 362, 'DIGITAL CATALOGUE', { s: 13, ls: 7, a: 'middle', c: C.sky })}
</g>
<g id="hero">
  ${svgImage('img-cover-hero', 84, 412, 632, 444, heroArt)}
</g>
${pillButton('btn-cover-explore', 284, 892, 232, 46, 'OPEN ISSUE  →', { bg: '#1e88e5', fg: '#ffffff', stroke: '#7cc0f5' })}
<g id="meta" data-hotspot="false">
  ${line(84, 990, 716, 990, { c: C.sky, op: 0.3 })}
  ${t(84, 1032, 'VOL. 01', { s: 12, ls: 4, c: C.sky })}
  ${t(400, 1032, 'EIGHT PAGES', { s: 12, ls: 4, c: C.sky, a: 'middle' })}
  ${t(716, 1032, 'ATLAS.EXAMPLE', { s: 12, ls: 4, c: C.sky, a: 'end' })}
</g>`;
  return shell(1, defs, body);
}

function pageContents() {
  const rows = [
    ['01', 'The Azure Series', 'Materials, finishes and the thinking behind them', '03', '#0d3357', '#1e88e5'],
    ['02', 'Collection One', 'Objects for the quiet hours of the day', '04', '#1565c0', '#7cc0f5'],
    ['03', 'Collection Two', 'Light, glass and slow movement', '05', '#08213a', '#1e88e5'],
    ['04', 'In Focus', 'A closer look at the Meridian lamp', '06', '#0b3358', '#bfe0fb'],
    ['05', 'Specifications', 'Dimensions, finishes and care', '07', '#1e88e5', '#d7ebfb'],
  ];

  const items = rows
    .map((r, i) => {
      const y = 372 + i * 124;
      const thumbSvg = `
        <defs>${grad('tg', [[0, r[4]], [1, r[5]]], { x1: 0, y1: 0, x2: 1, y2: 1 })}</defs>
        ${rect(0, 0, 56, 56, 'url(#tg)', { rx: 12 })}
        ${circle(28, 28, 16, { stroke: '#ffffff', sw: 1.4, op: 0.65 })}
      `;
      return `<g id="toc-item-${i + 1}">
      ${svgImage(`img-toc-${i + 1}`, 84, y - 34, 56, 56, thumbSvg)}
      ${t(160, y - 6, r[1], { s: 25, w: 700, c: C.navy })}
      ${t(160, y + 24, r[2], { s: 13, c: C.muted })}
      ${line(160, y + 46, 660, y + 46, { c: C.line })}
      ${t(716, y, r[3], { s: 20, w: 700, c: C.blue, a: 'end' })}
    </g>`;
    })
    .join('');

  const body = `
${rect(0, 0, W, H, C.paper)}
${rect(0, 0, W, 14, C.blue)}
<g id="toc-head" data-hotspot="false">
  ${t(84, 184, 'CONTENTS', { s: 12, ls: 7, c: C.blue })}
  ${t(84, 256, 'Inside this issue', { s: 48, w: 700, c: C.navy, f: SERIF })}
  ${line(84, 296, 716, 296, { c: C.navy, sw: 2, op: 0.85 })}
</g>
${pillButton('btn-toc-badge', 542, 160, 174, 36, '05 CHAPTERS', { bg: '#eaf3fc', fg: C.blue, stroke: '#bcd9f2' })}
<g id="toc-list" data-hotspot="false">${items}</g>
<g id="toc-foot">
  ${rect(84, 968, 632, 100, '#eef6fd', { rx: 10, stroke: '#d8e6f2' })}
  ${t(112, 1008, 'AZURE SERIES — 2026', { s: 13, w: 700, ls: 3, c: C.navy })}
  ${t(112, 1036, 'A digital catalogue in eight pages. Turn with the arrows, or open the contents at any time.', { s: 12, c: C.muted })}
</g>
${t(716, 1094, '02', { s: 12, ls: 2, c: C.muted, a: 'end' })}`;
  return shell(2, '', body);
}

function pageAbout() {
  const defs = grad('abg', [
    [0, '#071c30'],
    [1, '#0b3358'],
  ]);
  const stats = [
    ['12', 'materials'],
    ['48', 'finishes'],
    ['03', 'collections'],
  ]
    .map((s, i) => {
      const x = 84 + i * 216;
      return `<g id="stat-${i + 1}">
      ${rect(x - 14, 824, 180, 98, '#0c2c4c', { rx: 12, stroke: '#1d4d7a' })}
      ${t(x + 8, 876, s[0], { s: 44, w: 700, c: '#eaf3fc', f: SERIF })}
      ${t(x + 8, 904, s[1].toUpperCase(), { s: 11, ls: 3, c: C.sky })}
    </g>`;
    })
    .join('');

  const featureArt = `
    ${rect(0, 0, 340, 198, '#0b3155', { rx: 12 })}
    ${circle(106, 99, 68, { stroke: '#bfe0fb', sw: 1.2, op: 0.65 })}
    ${circle(170, 99, 68, { stroke: '#7cc0f5', sw: 1.2, op: 0.65 })}
    ${circle(234, 99, 68, { stroke: '#eaf3fc', sw: 1.2, op: 0.4 })}
  `;

  const body = `
${rect(0, 0, W, H, 'url(#abg)')}
<g id="ab" data-hotspot="false">
  ${t(84, 150, '01 — ABOUT', { s: 12, ls: 6, c: C.sky })}
  ${t(84, 260, 'Designed for the', { s: 52, c: '#f2f8fd', f: SERIF })}
  ${t(84, 322, 'way light moves.', { s: 52, c: '#f2f8fd', f: SERIF })}
  ${t(84, 396, 'Every piece in the Azure Series begins as a study of reflection —', { s: 16, c: '#a9c6de' })}
  ${t(84, 426, 'a marble surface, a brushed edge, a shadow that softens as the', { s: 16, c: '#a9c6de' })}
  ${t(84, 456, 'afternoon turns. We build slowly, and only in small numbers.', { s: 16, c: '#a9c6de' })}
  ${line(84, 522, 716, 522, { c: C.sky, op: 0.28 })}
</g>
<g id="feature-panel">
  ${rect(84, 556, 632, 238, '#0e3f6b', { rx: 14, stroke: '#235e94' })}
  ${svgImage('img-about-rings', 104, 576, 340, 198, featureArt)}
  ${t(470, 660, '“A quiet object', { s: 20, c: '#eaf3fc', f: SERIF })}
  ${t(470, 688, 'stays with you.”', { s: 20, c: '#eaf3fc', f: SERIF })}
</g>
<g id="stats" data-hotspot="false">${stats}</g>
${pillButton('btn-about-studio', 84, 962, 238, 44, 'STUDIO NOTES  →', { bg: '#1565c0', fg: '#ffffff', stroke: '#7cc0f5' })}
${t(716, 1090, '03', { s: 12, ls: 2, c: '#7c9cb8', a: 'end' })}`;
  return shell(3, defs, body);
}

function card(x, y, w, h, o) {
  const imgW = w - 32;
  const imgH = h - 130;
  const productArt = `
    <defs>${grad('g', o.stops, { x1: 0, y1: 0, x2: 1, y2: 1 })}</defs>
    ${rect(0, 0, imgW, imgH, 'url(#g)', { rx: 10 })}
    ${circle(imgW / 2, imgH / 2, o.r1, { stroke: '#ffffff', sw: 1.5, op: 0.55 })}
    ${rect(imgW / 2 - o.r2, imgH / 2 - o.r2, o.r2 * 2, o.r2 * 2, '#ffffff', { rx: o.r2, op: 0.16 })}
  `;
  return `<g id="${o.id}">
  ${rect(x, y, w, h, C.white, { rx: 14, stroke: C.line })}
  ${svgImage(`img-${o.id}`, x + 16, y + 16, imgW, imgH, productArt)}
  ${t(x + 22, y + h - 86, o.name, { s: 19, w: 700, c: C.navy })}
  ${t(x + 22, y + h - 60, o.desc, { s: 12, c: C.muted })}
  ${t(x + 22, y + h - 28, o.price, { s: 13, w: 700, c: C.blue })}
  ${t(x + w - 22, y + h - 28, o.tag, { s: 11, ls: 2, c: C.muted, a: 'end' })}
</g>`;
}

function pageCollectionOne() {
  const sA = [[0, '#0d3357'], [1, '#1e88e5']];
  const sB = [[0, '#7cc0f5'], [1, '#1565c0']];

  const body = `
${rect(0, 0, W, H, C.paper)}
${rect(0, 0, W, 14, C.blue)}
<g id="c1-head" data-hotspot="false">
  ${t(84, 132, '02 — COLLECTION ONE', { s: 12, ls: 6, c: C.blue })}
  ${t(84, 200, 'Objects for quiet hours', { s: 40, w: 700, c: C.navy, f: SERIF })}
  ${t(84, 232, 'Hand-finished in three workshops across the coast.', { s: 14, c: C.muted })}
</g>
${pillButton('btn-c1-tag', 552, 108, 164, 34, 'SERIES A · 04', { bg: '#eaf3fc', fg: C.blue, stroke: '#bcd9f2' })}
<g id="c1-grid" data-hotspot="false">
${card(84, 286, 316, 380, { id: 'p-arc', stops: sA, r1: 82, r2: 52, name: 'Arc Vessel', desc: 'Blown glass · 28 cm', price: 'From EUR 240', tag: 'A01' })}
${card(400, 286, 316, 380, { id: 'p-tide', stops: sB, r1: 70, r2: 70, name: 'Tide Tray', desc: 'Brushed steel · 41 cm', price: 'From EUR 190', tag: 'A02' })}
${card(84, 694, 316, 380, { id: 'p-meridian', stops: sB, r1: 94, r2: 40, name: 'Meridian Lamp', desc: 'Opal glass · 34 cm', price: 'From EUR 420', tag: 'A03' })}
${card(400, 694, 316, 380, { id: 'p-still', stops: sA, r1: 66, r2: 66, name: 'Still Bowl', desc: 'Unglazed stoneware', price: 'From EUR 150', tag: 'A04' })}
</g>
${t(84, 1100, 'ALL PRICES INCLUDE VAT', { s: 10, ls: 3, c: C.muted })}
${t(716, 1100, '04', { s: 12, ls: 2, c: C.muted, a: 'end' })}`;
  return shell(4, '', body);
}

function pageCollectionTwo() {
  const sA = [[0, '#08213a'], [1, '#1565c0']];
  const sB = [[0, '#bfe0fb'], [1, '#1e88e5']];

  const body = `
${rect(0, 0, W, H, C.paper)}
${rect(0, 0, W, 14, C.pale)}
<g id="c2-head" data-hotspot="false">
  ${t(84, 132, '03 — COLLECTION TWO', { s: 12, ls: 6, c: C.blue })}
  ${t(84, 200, 'Light, glass, slow movement', { s: 40, w: 700, c: C.navy, f: SERIF })}
  ${t(84, 232, 'A second family, made for the longer evenings.', { s: 14, c: C.muted })}
</g>
${pillButton('btn-c2-tag', 552, 108, 164, 34, 'SERIES B · 04', { bg: '#eaf3fc', fg: C.blue, stroke: '#bcd9f2' })}
<g id="c2-grid" data-hotspot="false">
${card(84, 286, 316, 380, { id: 'p-drift', stops: sA, r1: 58, r2: 58, name: 'Drift Carafe', desc: 'Smoked glass · 1 L', price: 'From EUR 120', tag: 'B01' })}
${card(400, 286, 316, 380, { id: 'p-halo', stops: sB, r1: 88, r2: 34, name: 'Halo Sconce', desc: 'Brass and opal glass', price: 'From EUR 360', tag: 'B02' })}
${card(84, 694, 316, 380, { id: 'p-mono', stops: sB, r1: 74, r2: 62, name: 'Mono Tray', desc: 'Cast resin · 36 cm', price: 'From EUR 98', tag: 'B03' })}
${card(400, 694, 316, 380, { id: 'p-lumen', stops: sA, r1: 96, r2: 46, name: 'Lumen Shade', desc: 'Linen over steel', price: 'From EUR 275', tag: 'B04' })}
</g>
${t(84, 1100, 'SHIP WORLDWIDE', { s: 10, ls: 3, c: C.muted })}
${t(716, 1100, '05', { s: 12, ls: 2, c: C.muted, a: 'end' })}`;
  return shell(5, '', body);
}

function pageFocus() {
  const defs = grad('fbg', [[0, '#04121f'], [1, '#0b3358']]);

  const meridianArt = `
    <defs>
      ${radial('fglow', [[0, '#bfe0fb', 0.7], [1, '#bfe0fb', 0]])}
      ${grad('fbeam', [[0, '#eaf3fc', 0.65], [1, '#eaf3fc', 0]])}
    </defs>
    <circle cx="316" cy="340" r="310" fill="url(#fglow)" opacity="0.58"/>
    ${rect(286, 20, 60, 640, 'url(#fbeam)', { op: 0.35 })}
    ${circle(316, 340, 150, { stroke: '#eaf3fc', sw: 1.2, op: 0.6 })}
    ${circle(316, 340, 214, { stroke: '#7cc0f5', sw: 1.2, op: 0.42 })}
    ${circle(316, 340, 278, { stroke: '#eaf3fc', sw: 1, op: 0.2 })}
    ${rect(238, 262, 156, 156, 'none', { rx: 78, stroke: '#f2f8fd', sw: 2, op: 0.9 })}
    ${circle(316, 340, 44, { fill: '#eaf3fc', op: 0.95 })}
  `;

  const body = `
${rect(0, 0, W, H, 'url(#fbg)')}
<g id="focus-art">
  ${svgImage('img-meridian-focus', 84, 120, 632, 680, meridianArt)}
</g>
<g id="focus-head" data-hotspot="false">
  ${t(84, 922, '04 — IN FOCUS', { s: 12, ls: 6, c: C.sky })}
  ${t(84, 982, 'The Meridian lamp', { s: 44, c: '#f2f8fd', f: SERIF })}
  ${t(84, 1020, 'Opal glass over a single brass column. Nothing hidden, nothing extra.', { s: 14, c: '#a9c6de' })}
</g>
${pillButton('btn-focus-spec', 84, 1048, 216, 40, 'SPECIFICATIONS  →', { bg: '#1e88e5', fg: '#ffffff', stroke: '#7cc0f5' })}
${t(716, 1096, '06', { s: 12, ls: 2, c: '#7c9cb8', a: 'end' })}`;
  return shell(6, defs, body);
}

function pageSpecs() {
  const specs = [
    ['Dimensions', '34 x 34 x 52 cm'],
    ['Weight', '2.4 kg'],
    ['Materials', 'Opal glass, brass'],
    ['Finishes', 'Brushed, oxidised'],
    ['Bulb', 'E27 · 6W LED'],
    ['Care', 'Dry cloth only'],
  ];
  const rows = specs
    .map((s, i) => {
      const y = 340 + i * 62;
      return `<g id="spec-${i + 1}">
      ${line(84, y + 22, 420, y + 22, { c: C.line })}
      ${t(84, y, s[0], { s: 13, ls: 1, c: C.muted })}
      ${t(420, y, s[1], { s: 15, w: 700, c: C.navy, a: 'end' })}
    </g>`;
    })
    .join('');

  const swatches = ['#08213a', '#1565c0', '#7cc0f5', '#bfe0fb', '#eaf3fc', '#f7fafd']
    .map((c, i) => {
      const x = 84 + (i % 3) * 106;
      const y = 748 + Math.floor(i / 3) * 122;
      const swImg = `${rect(0, 0, 90, 90, c, { rx: 10, stroke: C.line })}`;
      return `<g id="swatch-${i + 1}">
      ${svgImage(`img-swatch-${i + 1}`, x, y, 90, 90, swImg)}
      ${t(x, y + 110, `0${i + 1}`, { s: 10, ls: 2, c: C.muted })}
    </g>`;
    })
    .join('');

  const body = `
${rect(0, 0, W, H, C.paper)}
${rect(0, 0, W, 14, C.blue)}
<g id="spec-head" data-hotspot="false">
  ${t(84, 132, '05 — SPECIFICATIONS', { s: 12, ls: 6, c: C.blue })}
  ${t(84, 200, 'The details', { s: 40, w: 700, c: C.navy, f: SERIF })}
</g>
<g id="spec-table" data-hotspot="false">${rows}</g>
<g id="spec-swatches" data-hotspot="false">
  ${t(84, 720, 'FINISHES', { s: 11, ls: 4, c: C.blue })}
  ${swatches}
</g>
<g id="spec-note">
  ${rect(470, 300, 246, 290, '#eef6fd', { rx: 12, stroke: '#d8e6f2' })}
  ${t(498, 344, 'MADE TO ORDER', { s: 11, ls: 3, c: C.navy })}
  ${t(498, 386, 'Each piece is made', { s: 15, c: C.muted })}
  ${t(498, 410, 'to order in 4-6', { s: 15, c: C.muted })}
  ${t(498, 434, 'weeks and shipped', { s: 15, c: C.muted })}
  ${t(498, 458, 'in recycled crating.', { s: 15, c: C.muted })}
  ${line(498, 496, 688, 496, { c: C.line })}
  ${t(498, 536, 'ATLAS.EXAMPLE', { s: 12, w: 700, ls: 2, c: C.blue })}
</g>
${pillButton('btn-spec-sample', 470, 616, 246, 44, 'REQUEST SAMPLES  →', { bg: C.blue, fg: '#ffffff' })}
${t(84, 1100, 'SUBJECT TO AVAILABILITY', { s: 10, ls: 3, c: C.muted })}
${t(716, 1100, '07', { s: 12, ls: 2, c: C.muted, a: 'end' })}`;
  return shell(7, '', body);
}

function pageBack() {
  const defs = grad('bbg', [
    [0, '#04101f'],
    [1, '#0a3a63'],
  ]);
  const dots = [];
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 22; c++) {
      dots.push(circle(96 + c * 28, 150 + r * 28, 3, { fill: '#7cc0f5', op: 0.25 }));
    }
  }

  const badgeEmblem = `
    ${circle(52, 52, 48, { fill: '#0b2d50', stroke: '#7cc0f5', sw: 1.5 })}
    ${circle(52, 52, 26, { fill: '#1e88e5', op: 0.85 })}
  `;

  const body = `
${rect(0, 0, W, H, 'url(#bbg)')}
<g id="back-dots" data-hotspot="false">${dots.join('')}</g>
${svgImage('img-back-emblem', 348, 340, 104, 104, badgeEmblem)}
<g id="back-mark">
  ${t(400, 536, 'ATLAS', { s: 76, w: 700, a: 'middle', c: '#f2f8fd', ls: 14 })}
  ${line(280, 572, 520, 572, { c: C.sky, op: 0.5 })}
  ${t(400, 608, 'AZURE SERIES 2026', { s: 12, ls: 6, a: 'middle', c: C.sky })}
</g>
<g id="back-contact">
  ${rect(220, 740, 360, 146, '#082746', { rx: 14, stroke: '#1d4d7a' })}
  ${t(400, 782, 'hello@atlas.example', { s: 16, a: 'middle', c: '#dbeaf7' })}
  ${t(400, 814, '+00 800 1234 5678', { s: 16, a: 'middle', c: '#dbeaf7' })}
  ${t(400, 846, 'atlas.example/catalogue', { s: 16, a: 'middle', c: '#7cc0f5' })}
</g>
${pillButton('btn-back-inquire', 274, 912, 252, 46, 'BOOK AN APPOINTMENT', { bg: '#1e88e5', fg: '#ffffff', stroke: '#7cc0f5' })}
<g id="back-foot" data-hotspot="false">
  ${line(84, 1010, 716, 1010, { c: C.sky, op: 0.25 })}
  ${t(84, 1046, 'PRINTED IN THE EU', { s: 10, ls: 3, c: '#7c9cb8' })}
  ${t(716, 1046, '08', { s: 12, ls: 2, c: '#7c9cb8', a: 'end' })}
</g>`;
  return shell(8, defs, body);
}

/* ----------------------------------------------------------------- output */

const outDir = path.resolve('public/pages');
fs.mkdirSync(outDir, { recursive: true });

const pages = [
  ['page-01-cover.svg', pageCover()],
  ['page-02-contents.svg', pageContents()],
  ['page-03-about.svg', pageAbout()],
  ['page-04-collection-one.svg', pageCollectionOne()],
  ['page-05-collection-two.svg', pageCollectionTwo()],
  ['page-06-focus.svg', pageFocus()],
  ['page-07-specs.svg', pageSpecs()],
  ['page-08-back.svg', pageBack()],
];

for (const [name, svg] of pages) {
  fs.writeFileSync(path.join(outDir, name), svg);
  console.log('wrote', name, (svg.length / 1024).toFixed(1) + 'kB');
}
