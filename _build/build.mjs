// Gera os arquivos do README de perfil: banner, cartões de contato e a folha do portfólio (PT/EN).
// Uso: node _build/build.mjs   (precisa do Chrome instalado e do sharp em ../web/node_modules)
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { contact, sheets } from "./content.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, "..");
const require = createRequire(join(here, "../../web/package.json"));
const sharp = require("sharp");

const C = {
  void: "#0B0910",
  surface: "#15111D",
  line: "#2A2238",
  ink: "#EEE9F5",
  muted: "#A79FB5",
  heresy: "#A855F7",
  deep: "#3B0764",
  soft: "#241433",
};

const b64 = (file) => readFileSync(join(here, file)).toString("base64");
const fontFace = (family, file, weight) =>
  `@font-face{font-family:'${family}';font-weight:${weight};src:url(data:font/woff2;base64,${b64("fonts/" + file)}) format('woff2');}`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Caminhos do wordmark (sem o "_", que ganha animação própria).
const wordmarkSvg = readFileSync(join(here, "hxresy-wordmark-dark.svg"), "utf8");
const wordmarkPaths = wordmarkSvg.match(/<path[^>]*><\/path>/g).join("");

// ── Banner ────────────────────────────────────────────────────────────
function header() {
  const fonts = fontFace("JB", "jetbrains-mono-latin-400-normal.woff2", 400);
  const mark = b64("hxresy-x-mark.webp");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="300" viewBox="0 0 1200 300" fill="none">
  <defs>
    <style>${fonts}
      .mono{font-family:'JB',ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.22em;text-transform:uppercase}
      @keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
      .cursor{animation:blink 1.1s steps(1) infinite}
    </style>
    <radialGradient id="glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(1010 150) rotate(90) scale(260 420)">
      <stop stop-color="${C.heresy}" stop-opacity=".28"/><stop offset="1" stop-color="${C.heresy}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="card"><rect width="1200" height="300" rx="20"/></clipPath>
  </defs>
  <g clip-path="url(#card)">
    <rect width="1200" height="300" fill="${C.void}"/>
    <rect width="1200" height="300" fill="url(#glow)"/>
    <image href="data:image/webp;base64,${mark}" x="860" y="20" width="260" height="260" style="mix-blend-mode:screen"/>
    <g transform="translate(64 62) scale(1.55)" fill="${C.ink}">${wordmarkPaths}
      <rect class="cursor" x="306.8" y="70" width="34" height="10" fill="${C.heresy}"/>
    </g>
    <text x="68" y="246" class="mono" font-size="15" fill="${C.muted}">Gabriel Bacci · Desenvolvedor full-stack · Designer de marca</text>
  </g>
  <rect x=".5" y=".5" width="1199" height="299" rx="19.5" stroke="${C.line}"/>
</svg>`;
}

// ── Cartões de contato ────────────────────────────────────────────────
const ICONS = {
  whatsapp: { color: "#25D366", body: `<path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"/>` },
  email: { color: C.heresy, body: `<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>` },
  site: { color: C.heresy, body: `<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>` },
  linkedin: { color: "#3B8FE0", body: `<rect x="2" y="2" width="20" height="20" rx="4"/><path d="M7.5 10.5v6M7.5 7.5v.01M11.5 16.5v-6M11.5 13a2.5 2.5 0 0 1 5 0v3.5"/>` },
};

function card(key, title, value) {
  const fonts =
    fontFace("SG", "space-grotesk-latin-500-normal.woff2", 500) +
    fontFace("JB", "jetbrains-mono-latin-400-normal.woff2", 400);
  const icon = ICONS[key];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="250" height="60" viewBox="0 0 250 60" fill="none">
  <defs><style>${fonts}
    .t{font-family:'JB',ui-monospace,Menlo,monospace;font-size:9.5px;letter-spacing:.2em;text-transform:uppercase;fill:${C.muted}}
    .v{font-family:'SG',system-ui,sans-serif;font-size:14px;font-weight:500;fill:${C.ink}}
  </style></defs>
  <rect x=".5" y=".5" width="249" height="59" rx="10" fill="${C.void}" stroke="${C.line}"/>
  <rect x="10" y="10" width="40" height="40" rx="8" fill="${C.surface}" stroke="${C.soft}"/>
  <g transform="translate(19 19) scale(.9167)" stroke="${icon.color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none">${icon.body}</g>
  <text x="62" y="25" class="t">${esc(title)}</text>
  <text x="62" y="43" class="v">${esc(value)}</text>
  <path d="M228 26h6v6M228 32l6-6" stroke="${C.heresy}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}

// ── Folha do portfólio ────────────────────────────────────────────────
function sheet(t) {
  const proj = t.projects
    .map(
      ([title, kicker, text, tags], i) => `
      <div class="row">
        <span class="num">0${i + 1}</span>
        <div><p class="ptitle">${esc(title)}</p><p class="pkick">${esc(kicker)}</p></div>
        <p class="ptext">${esc(text)}</p>
        <p class="ptags">${tags.map(esc).join("<br>")}</p>
      </div>`
    )
    .join("");
  const path = t.path
    .map(
      ([when, what, where]) => `
      <div class="step"><span class="when">${esc(when)}</span><div><p class="stitle">${esc(what)}</p><p class="ssub">${esc(where)}</p></div></div>`
    )
    .join("");
  const tools = t.tools
    .map(([k, v]) => `<div class="tool"><span class="tk">${esc(k)}</span><span class="tv">${esc(v)}</span></div>`)
    .join("");
  const contacts = ["whatsapp", "email", "site", "linkedin", "github"]
    .map((k) => `<div class="c"><span class="ck">${t.contactLabels[k]}</span><span class="cv">${esc(contact[k].label)}</span></div>`)
    .join("");

  return `<!doctype html><html lang="${t.lang}"><head><meta charset="utf-8"><style>
  @font-face{font-family:SG;font-weight:400;src:url(fonts/space-grotesk-latin-400-normal.woff2)}
  @font-face{font-family:SG;font-weight:500;src:url(fonts/space-grotesk-latin-500-normal.woff2)}
  @font-face{font-family:SG;font-weight:700;src:url(fonts/space-grotesk-latin-700-normal.woff2)}
  @font-face{font-family:JB;font-weight:400;src:url(fonts/jetbrains-mono-latin-400-normal.woff2)}
  @font-face{font-family:JB;font-weight:500;src:url(fonts/jetbrains-mono-latin-500-normal.woff2)}
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{background:#ff00ff}
  body{width:900px;padding:0}
  .sheet{width:900px;background:${C.void};color:${C.ink};font-family:SG,sans-serif;-webkit-font-smoothing:antialiased}
  .wrap{padding:52px 56px 44px}
  .mono,.top,.num,.ptags,.k,.tag,.when,.tk,.ck,.chip{font-family:JB,monospace;text-transform:uppercase;letter-spacing:.18em}
  .top{display:flex;justify-content:space-between;font-size:10.5px;color:${C.muted};padding-bottom:18px;border-bottom:1px solid ${C.ink}33}
  .top span:last-child{color:${C.ink}} .top span:last-child::before{content:"";display:inline-block;width:8px;height:8px;background:${C.heresy};margin-right:10px;vertical-align:0}
  .hero{display:grid;grid-template-columns:1fr 250px;gap:40px;padding:36px 0 32px;border-bottom:1px solid ${C.ink}33}
  .wm{height:74px;display:block}
  h1{font-weight:500;font-size:27px;line-height:1.25;letter-spacing:-.01em;margin-top:26px}
  h1 em{font-style:normal;color:${C.heresy}}
  .about{margin-top:16px;color:${C.muted};font-size:14.5px;line-height:1.6;max-width:520px}
  .facts{display:flex;gap:34px;margin-top:22px;padding-top:18px;border-top:1px solid ${C.line}}
  .k{font-size:9.5px;color:${C.muted}} .v{font-weight:500;font-size:15px;margin-top:6px}
  .markbox{position:relative;border-radius:16px;overflow:hidden;background:radial-gradient(circle at 50% 45%,${C.soft},${C.void} 72%);border:1px solid ${C.line};aspect-ratio:250/300}
  .markbox img{position:absolute;inset:8% 4% 18%;width:92%;height:74%;object-fit:contain;mix-blend-mode:screen}
  .chip{position:absolute;left:14px;bottom:14px;background:${C.ink};color:${C.void};font-size:10px;padding:6px 10px;border-radius:4px}
  .sec{padding-top:26px}
  .shead{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px}
  h2{font-weight:700;font-size:22px;letter-spacing:-.02em} h2 em{font-style:normal;color:${C.heresy}}
  h2::after{content:"";display:inline-block;width:.45em;height:.12em;background:${C.heresy};margin-left:.12em}
  .tag{font-size:10px;color:${C.muted}}
  .row{display:grid;grid-template-columns:34px 190px 1fr 140px;gap:16px;padding:15px 0;border-bottom:1px solid ${C.line}}
  .row:last-child{border-bottom:0}
  .num{font-size:11px;color:${C.heresy};padding-top:3px}
  .ptitle{font-weight:700;font-size:16px;letter-spacing:-.01em} .pkick{font-size:12.5px;color:${C.muted};margin-top:3px}
  .ptext{font-size:13px;line-height:1.55;color:${C.ink}dd}
  .ptags{font-size:9.5px;color:${C.muted};text-align:right;line-height:1.9}
  .cols{display:grid;grid-template-columns:1fr 1fr;gap:36px;margin-top:22px}
  .cols>div{border-top:1px solid ${C.ink}33;padding-top:20px}
  .step{display:grid;grid-template-columns:96px 1fr;gap:12px;padding:12px 0;border-bottom:1px solid ${C.line}} .step:last-child{border-bottom:0}
  .when{font-size:9.5px;color:${C.heresy};padding-top:3px;letter-spacing:.1em}
  .stitle{font-weight:500;font-size:14px} .ssub{font-size:12.5px;color:${C.muted};margin-top:3px;line-height:1.45}
  .tool{display:grid;grid-template-columns:110px 1fr;gap:12px;padding:11px 0;border-bottom:1px solid ${C.line}} .tool:last-child{border-bottom:0}
  .tk{font-size:9.5px;color:${C.muted};padding-top:2px} .tv{font-size:13px;line-height:1.5}
  .saints{margin-top:26px;border-top:1px solid ${C.ink}33;padding-top:20px}
  .sgrid{display:grid;grid-template-columns:1fr 150px 150px 150px;gap:12px;margin-top:14px;align-items:start}
  .stext{font-size:13.5px;line-height:1.6;color:${C.ink}dd;padding-right:8px}
  .sstep{border:1px solid ${C.line};border-radius:10px;overflow:hidden;background:#000}
  .sstep img{display:block;width:100%;aspect-ratio:1;object-fit:cover}
  .sstep img.contain{object-fit:contain;padding:12px}
  .slabel{display:flex;gap:8px;align-items:baseline;padding:8px 10px;background:${C.surface};font-size:12.5px;font-weight:500}
  .slabel b,.shirtcap b{font-family:JB,monospace;font-weight:400;font-size:9.5px;color:${C.heresy};letter-spacing:.1em}
  .shirt{margin-top:12px;border:1px solid ${C.line};border-radius:12px;overflow:hidden;background:#eceae8}
  .shirt img{display:block;width:100%}
  .shirtcap{display:flex;justify-content:space-between;align-items:baseline;padding:10px 14px;background:${C.surface};font-size:13px;font-weight:500}
  .shirtcap span:last-child{font-family:JB,monospace;text-transform:uppercase;letter-spacing:.18em;font-size:9.5px;color:${C.muted};font-weight:400}
  .foot{background:linear-gradient(135deg,${C.deep},${C.soft} 55%,${C.surface});padding:40px 56px 44px;display:grid;grid-template-columns:1fr 330px;gap:36px;align-items:end}
  .cta{font-weight:700;font-size:36px;letter-spacing:-.03em;line-height:1.05}
  .cta::after{content:"";display:inline-block;width:.45em;height:.12em;background:${C.heresy};margin-left:.1em}
  .ctatext{margin-top:14px;font-size:14px;line-height:1.55;color:${C.ink}bb;max-width:330px}
  .where{margin-top:18px;font-family:JB,monospace;text-transform:uppercase;letter-spacing:.18em;font-size:10px;color:${C.ink}99}
  .where::before{content:"";display:inline-block;width:7px;height:7px;background:${C.heresy};margin-right:9px}
  .c{display:flex;justify-content:space-between;align-items:baseline;padding:9px 0;border-bottom:1px solid ${C.ink}22} .c:last-child{border-bottom:0}
  .ck{font-size:9.5px;color:${C.ink}99} .cv{font-weight:500;font-size:14px}
</style></head><body><div class="sheet">
  <div class="wrap">
    <div class="top">${t.top.map((s) => `<span>${esc(s)}</span>`).join("")}</div>
    <div class="hero">
      <div>
        <img class="wm" src="hxresy-wordmark-dark.svg" alt="">
        <h1>${esc(t.headline[0])}<br>${esc(t.headline[1])}<em>${esc(t.headline[2])}</em>${esc(t.headline[3])}</h1>
        <p class="about">${esc(t.about)}</p>
        <div class="facts">${t.facts.map(([k, v]) => `<div><p class="k">${esc(k)}</p><p class="v">${esc(v)}</p></div>`).join("")}</div>
      </div>
      <div class="markbox"><img src="hxresy-x-mark.webp" alt=""><span class="chip">${esc(t.markChip)}</span></div>
    </div>
    <div class="sec">
      <div class="shead"><h2>${esc(t.projectsTitle[0])}<em>${esc(t.projectsTitle[1])}</em></h2><span class="tag">${esc(t.projectsCount)}</span></div>
      ${proj}
    </div>
    <div class="saints">
      <div class="shead"><h2>${esc(t.saints.title[0])}<em>${esc(t.saints.title[1])}</em></h2><span class="tag">${esc(t.saints.tag)}</span></div>
      <div class="sgrid">
        <p class="stext">${esc(t.saints.text)}</p>
        ${t.saints.steps.map(([n, label], i) => `<div class="sstep"><img src="${["saints-conceito.webp", "saints-monograma.webp", "saints-lockup.svg"][i]}" class="${i === 2 ? "contain" : ""}" alt=""><p class="slabel"><b>${n}</b>${esc(label)}</p></div>`).join("")}
      </div>
      <div class="shirt"><img src="saints-camisa.webp" alt=""><p class="shirtcap"><span><b>${t.saints.shirt[0]}</b>&nbsp;&nbsp;${esc(t.saints.shirt[1])}</span><span>${esc(t.saints.shirt[2])}</span></p></div>
    </div>
    <div class="cols">
      <div><div class="shead"><h2>${esc(t.pathTitle)}</h2><span class="tag">${esc(t.pathTag)}</span></div>${path}</div>
      <div><div class="shead"><h2>${esc(t.toolsTitle)}</h2><span class="tag">${esc(t.toolsTag)}</span></div>${tools}</div>
    </div>
  </div>
  <div class="foot">
    <div><p class="cta">${esc(t.ctaTitle)}</p><p class="ctatext">${esc(t.ctaText)}</p><p class="where">${esc(t.ctaWhere)}</p></div>
    <div>${contacts}</div>
  </div>
</div></body></html>`;
}

const CHROME = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find((p) => {
  try {
    readFileSync(p, { flag: "r" }).length;
    return true;
  } catch {
    return false;
  }
});

async function renderSheet(lang) {
  const html = join(here, `sheet-${lang}.html`);
  writeFileSync(html, sheet(sheets[lang]));
  const raw = join(here, `raw-${lang}.png`);
  execFileSync(CHROME, [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--force-device-scale-factor=2",
    "--window-size=900,4400",
    "--virtual-time-budget=4000",
    `--screenshot=${raw}`,
    pathToFileURL(html).href,
  ]);
  // Corta o fundo magenta que sobra embaixo da folha.
  const file = join(out, `portfolio-${lang}.png`);
  await sharp(raw).trim({ background: "#ff00ff", threshold: 10 }).png({ compressionLevel: 9 }).toFile(file);
  const m = await sharp(file).metadata();
  console.log(`portfolio-${lang}.png ${m.width}x${m.height}`);
}

writeFileSync(join(out, "header.svg"), header());
const titles = { whatsapp: "WhatsApp", email: "E-mail", site: "Site", linkedin: "LinkedIn" };
// O endereço completo não cabe no cartão; ele aparece na folha e o clique abre o e-mail.
const values = { ...Object.fromEntries(Object.keys(titles).map((k) => [k, contact[k].label])), email: "Mande um e-mail" };
for (const k of Object.keys(titles)) writeFileSync(join(out, `card-${k}.svg`), card(k, titles[k], values[k]));
console.log("header.svg + cards ok");
await renderSheet("pt");
await renderSheet("en");
