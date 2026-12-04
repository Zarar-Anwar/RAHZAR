import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "images");
mkdirSync(join(root, "products"), { recursive: true });

const bottles = [
  {
    file: "sample-01.svg",
    body: `<path d="M228 168h64v28h-64z" fill="url(#gold)"/><path d="M246 196h28v52h-28z" fill="url(#gold)"/><path d="M168 248h184l22 430H146z" fill="url(#glass)" stroke="#C8A96A" stroke-width="2"/><path d="M196 290h28l-8 340h-28z" fill="#F5F0E6" opacity=".12"/>`,
  },
  {
    file: "sample-02.svg",
    body: `<rect x="236" y="150" width="48" height="34" rx="4" fill="url(#gold)"/><rect x="250" y="184" width="20" height="46" fill="url(#gold)"/><path d="M180 250c0-18 28-28 80-28s80 10 80 28c28 40 48 150 36 390H144c-12-240 8-350 36-390z" fill="url(#glass)" stroke="#C8A96A" stroke-width="2"/><path d="M210 300c8 80 6 220-4 300" stroke="#F5F0E6" stroke-opacity=".2" stroke-width="10"/>`,
  },
  {
    file: "sample-03.svg",
    body: `<rect x="244" y="132" width="32" height="70" fill="url(#gold)"/><circle cx="260" cy="390" r="128" fill="url(#glass)" stroke="#C8A96A" stroke-width="2"/><path d="M210 330c30-40 70-40 100 0" fill="none" stroke="#F5F0E6" stroke-opacity=".18" stroke-width="8"/><rect x="228" y="118" width="64" height="22" fill="url(#gold)"/>`,
  },
  {
    file: "sample-04.svg",
    body: `<path d="M236 140h48l-6 22h-36z" fill="url(#gold)"/><path d="M248 162h24v40h-24z" fill="url(#gold)"/><path d="M214 210c40-28 92-28 132 0 36 70 48 210 20 430H190c-24-220-10-360 24-430z" fill="url(#glass)" stroke="#C8A96A" stroke-width="2"/><path d="M236 280c18 90 16 220 4 320" stroke="#F5F0E6" stroke-opacity=".16" stroke-width="12"/>`,
  },
  {
    file: "sample-05.svg",
    body: `<rect x="230" y="146" width="60" height="24" fill="url(#gold)"/><rect x="248" y="170" width="24" height="58" fill="url(#gold)"/><path d="M176 240h168v430H176z" fill="url(#glass)" stroke="#C8A96A" stroke-width="2"/><path d="M196 240v430M216 240v430M236 240v430M276 240v430M296 240v430M316 240v430" stroke="#C8A96A" stroke-opacity=".28"/>`,
  },
  {
    file: "sample-06.svg",
    body: `<polygon points="260,128 292,160 260,192 228,160" fill="url(#gold)"/><rect x="248" y="192" width="24" height="40" fill="url(#gold)"/><polygon points="150,280 370,280 330,670 190,670" fill="url(#glass)" stroke="#C8A96A" stroke-width="2"/><polygon points="230,340 290,340 276,600 244,600" fill="#F5F0E6" opacity=".08"/>`,
  },
];

function frame(inner) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1a1a1a"/>
      <stop offset="100%" stop-color="#080808"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="46%" r="42%">
      <stop offset="0%" stop-color="#C8A96A" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#C8A96A" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3a3326"/>
      <stop offset="42%" stop-color="#121212"/>
      <stop offset="100%" stop-color="#241f16"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#F3E6C4"/>
      <stop offset="48%" stop-color="#C8A96A"/>
      <stop offset="100%" stop-color="#8C7340"/>
    </linearGradient>
  </defs>
  <rect width="640" height="800" fill="url(#bg)"/>
  <circle cx="320" cy="430" r="230" fill="url(#glow)"/>
  <rect x="48" y="48" width="544" height="704" fill="none" stroke="#C8A96A" stroke-opacity="0.35"/>
  ${inner}
  <text x="320" y="742" text-anchor="middle" fill="#C8A96A" font-family="Georgia, serif" font-size="18" letter-spacing="8">RAHZAR</text>
</svg>`;
}

for (const bottle of bottles) {
  writeFileSync(join(root, "products", bottle.file), frame(bottle.body));
}

const hero = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000">
  <defs>
    <linearGradient id="night" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#141414"/>
      <stop offset="55%" stop-color="#080808"/>
      <stop offset="100%" stop-color="#1c1812"/>
    </linearGradient>
    <radialGradient id="lamp" cx="72%" cy="48%" r="38%">
      <stop offset="0%" stop-color="#C8A96A" stop-opacity="0.38"/>
      <stop offset="55%" stop-color="#C8A96A" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#C8A96A" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#4a4030"/>
      <stop offset="40%" stop-color="#141414"/>
      <stop offset="100%" stop-color="#2a2418"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#F6E7C8"/>
      <stop offset="50%" stop-color="#C8A96A"/>
      <stop offset="100%" stop-color="#8d7342"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#night)"/>
  <rect width="1600" height="1000" fill="url(#lamp)"/>
  <g transform="translate(980,90) scale(1.15)">
    <rect x="168" y="70" width="84" height="36" fill="url(#gold)"/>
    <rect x="196" y="106" width="28" height="70" fill="url(#gold)"/>
    <path d="M70 190h280l34 560H36z" fill="url(#glass)" stroke="#C8A96A" stroke-width="3"/>
    <path d="M120 250h36l-12 430h-36z" fill="#F5F0E6" opacity="0.14"/>
    <text x="210" y="520" text-anchor="middle" fill="#C8A96A" font-family="Georgia, serif" font-size="22" letter-spacing="6">RAHZAR</text>
  </g>
  <path d="M0 860h1600" stroke="#C8A96A" stroke-opacity="0.25"/>
</svg>`;

writeFileSync(join(root, "hero.svg"), hero);
console.log("wrote images");
