/**
 * Малюнки виробів для макета на сторінці «Створити свій».
 * Чиста функція без React: повертає SVG-розмітку (viewBox 400×440), тому її легко
 * перевіряти окремо. Колір береться з палітри, тож небезпечного вводу тут немає.
 */

export type Garment = "t-shirt" | "sweatshirt" | "hoodie" | "cap" | "shopper";
export type Side = "front" | "back";
export type PrintFormat = "A7" | "A6" | "A5" | "A4" | "A3";

export const VIEW_W = 400;
export const VIEW_H = 440;

function rgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(hex: string, to: [number, number, number], t: number): string {
  const [r, g, b] = rgb(hex);
  const f = (a: number, c: number) => Math.round(a + (c - a) * t).toString(16).padStart(2, "0");
  return `#${f(r, to[0])}${f(g, to[1])}${f(b, to[2])}`;
}
export const shade = (hex: string, t: number) => mix(hex, [0, 0, 0], t);
export const tint = (hex: string, t: number) => mix(hex, [255, 255, 255], t);
export function isDark(hex: string): boolean {
  const [r, g, b] = rgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.5;
}

/* ---------- Область принта ---------- */

export interface PrintCfg {
  /** Межі, у яких можна рухати принт. */
  x0: number; x1: number; y0: number; y1: number;
  /** Верх принта за замовчуванням. */
  top: number;
}

export const PRINT_CFG: Record<Garment, Record<Side, PrintCfg>> = {
  "t-shirt": {
    front: { x0: 110, x1: 290, y0: 74, y1: 388, top: 118 },
    back: { x0: 110, x1: 290, y0: 74, y1: 388, top: 108 }
  },
  sweatshirt: {
    front: { x0: 110, x1: 290, y0: 82, y1: 366, top: 118 },
    back: { x0: 110, x1: 290, y0: 82, y1: 366, top: 108 }
  },
  hoodie: {
    front: { x0: 110, x1: 290, y0: 132, y1: 296, top: 136 },
    back: { x0: 110, x1: 290, y0: 150, y1: 366, top: 170 }
  },
  cap: {
    front: { x0: 118, x1: 282, y0: 92, y1: 240, top: 124 },
    back: { x0: 118, x1: 282, y0: 92, y1: 240, top: 124 }
  },
  shopper: {
    front: { x0: 86, x1: 314, y0: 168, y1: 388, top: 180 },
    back: { x0: 86, x1: 314, y0: 168, y1: 388, top: 180 }
  }
};

// Розміри областей принта в координатах макета (пропорція аркуша 1 : 1.41).
const SHEET: Record<"A6" | "A5" | "A4" | "A3", { w: number; h: number }> = {
  A6: { w: 62, h: 88 },
  A5: { w: 88, h: 124 },
  A4: { w: 124, h: 175 },
  A3: { w: 175, h: 247 }
};
// На кепці принт горизонтальний і менший.
const CAP_BOX: Record<"A7" | "A6", { w: number; h: number }> = {
  A7: { w: 64, h: 44 },
  A6: { w: 92, h: 62 }
};

export function formatBox(garment: Garment, format: PrintFormat): { w: number; h: number } {
  if (garment === "cap") return CAP_BOX[format === "A7" ? "A7" : "A6"];
  return SHEET[format === "A7" ? "A6" : format];
}

/* ---------- Малюнок виробу ---------- */

export interface GarmentOpts { garment: Garment; side: Side; colorHex: string }

const BLUR = 'filter="url(#g-blur)"';

function seamStroke(dark: boolean) {
  return dark ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.22)";
}

function tshirt({ side, colorHex }: GarmentOpts) {
  const neck = side === "front" ? 124 : 74;
  const body = `M150 52 C130 57 106 64 84 76 L36 152 L74 176 L108 150 Q103 270 108 392 Q200 402 292 392 Q297 270 292 150 L326 176 L364 152 L316 76 C294 64 270 57 250 52 Q200 ${neck} 150 52 Z`;
  const d = isDark(colorHex);
  const sc = seamStroke(d);
  const inner = side === "front" ? `<path d="M150 52 Q200 44 250 52 Q200 ${neck} 150 52 Z" fill="${shade(colorHex, 0.4)}"/>` : "";
  const folds = `
    <g ${BLUR} fill="none" stroke-linecap="round">
      <path d="M108 152 Q148 198 138 250" stroke="#000" stroke-opacity="0.22" stroke-width="12"/>
      <path d="M292 152 Q252 198 262 250" stroke="#000" stroke-opacity="0.22" stroke-width="12"/>
      <path d="M144 118 Q200 148 258 116" stroke="#fff" stroke-opacity="${d ? 0.1 : 0.35}" stroke-width="14"/>
      <path d="M168 205 Q176 290 166 382" stroke="#fff" stroke-opacity="${d ? 0.07 : 0.25}" stroke-width="16"/>
      <path d="M232 220 Q226 300 236 384" stroke="#000" stroke-opacity="0.13" stroke-width="16"/>
      <path d="M130 330 Q200 350 272 326" stroke="#000" stroke-opacity="0.14" stroke-width="12"/>
      <path d="M68 100 Q56 128 52 150" stroke="#fff" stroke-opacity="${d ? 0.08 : 0.25}" stroke-width="10"/>
      <path d="M332 100 Q344 128 348 150" stroke="#000" stroke-opacity="0.18" stroke-width="10"/>
      <path d="M52 150 L88 172" stroke="#000" stroke-opacity="0.2" stroke-width="8"/>
      <path d="M348 150 L312 172" stroke="#000" stroke-opacity="0.2" stroke-width="8"/>
    </g>`;
  const seams = `
    <g fill="none" stroke="${sc}" stroke-width="1.3">
      <path d="M86 78 Q102 114 108 150"/><path d="M314 78 Q298 114 292 150"/>
      <path d="M40 145 L79 169" stroke-dasharray="2.5 2.5"/><path d="M360 145 L321 169" stroke-dasharray="2.5 2.5"/>
      <path d="M110 383 Q200 393 290 383" stroke-dasharray="2.5 2.5"/>
    </g>`;
  const collar = `
    <path d="M150 52 Q200 ${neck} 250 52" fill="none" stroke="${shade(colorHex, 0.22)}" stroke-width="11" stroke-linecap="round"/>
    <path d="M150 52 Q200 ${neck} 250 52" fill="none" stroke="${d ? "rgba(255,255,255,0.20)" : "rgba(255,255,255,0.45)"}" stroke-width="2.5" stroke-linecap="round" transform="translate(0,-2)"/>
    <path d="M150 52 Q200 ${neck - 10} 250 52" fill="none" stroke="rgba(0,0,0,0.25)" stroke-width="1" transform="translate(0,6)"/>`;
  return { body, inner, folds, seams, over: collar, tex: 0.9 };
}

function sweatBody(side: Side) {
  const neck = side === "front" ? 112 : 72;
  return `M150 52 C128 56 108 64 92 74 L58 120 Q42 210 38 304 L84 310 Q90 232 108 168 L108 398 Q200 410 292 398 L292 168 Q310 232 316 310 L362 304 Q358 210 342 120 L308 74 C292 64 272 56 250 52 Q200 ${neck} 150 52 Z`;
}

function ribbed(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, x4: number, y4: number, col: string) {
  // «Резинка» манжета/пояса: контур + тонкі вертикальні рубчики.
  let lines = "";
  const steps = 9;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const ax = x1 + (x2 - x1) * t, ay = y1 + (y2 - y1) * t;
    const bx = x4 + (x3 - x4) * t, by = y4 + (y3 - y4) * t;
    lines += `<path d="M${ax.toFixed(1)} ${ay.toFixed(1)} L${bx.toFixed(1)} ${by.toFixed(1)}"/>`;
  }
  return `<path d="M${x1} ${y1} L${x2} ${y2} L${x3} ${y3} L${x4} ${y4} Z" fill="${col}"/><g stroke="rgba(0,0,0,0.22)" stroke-width="1" fill="none">${lines}</g>`;
}

function sweat({ side, colorHex, garment }: GarmentOpts) {
  const hood = garment === "hoodie";
  const body = sweatBody(side);
  const d = isDark(colorHex);
  const sc = seamStroke(d);
  const rib = shade(colorHex, 0.1);
  const neck = side === "front" ? 112 : 72;
  const inner = !hood && side === "front" ? `<path d="M150 52 Q200 44 250 52 Q200 ${neck} 150 52 Z" fill="${shade(colorHex, 0.4)}"/>` : "";
  const folds = `
    <g ${BLUR} fill="none" stroke-linecap="round">
      <path d="M108 170 Q150 214 140 262" stroke="#000" stroke-opacity="0.22" stroke-width="12"/>
      <path d="M292 170 Q250 214 260 262" stroke="#000" stroke-opacity="0.22" stroke-width="12"/>
      <path d="M140 126 Q200 156 262 124" stroke="#fff" stroke-opacity="${d ? 0.09 : 0.32}" stroke-width="16"/>
      <path d="M168 200 Q174 290 166 366" stroke="#fff" stroke-opacity="${d ? 0.06 : 0.22}" stroke-width="16"/>
      <path d="M232 214 Q228 296 236 368" stroke="#000" stroke-opacity="0.12" stroke-width="16"/>
      <path d="M70 140 Q58 210 52 292" stroke="#fff" stroke-opacity="${d ? 0.07 : 0.22}" stroke-width="12"/>
      <path d="M330 140 Q342 210 348 292" stroke="#000" stroke-opacity="0.18" stroke-width="12"/>
      <path d="M60 220 Q74 236 62 262" stroke="#000" stroke-opacity="0.2" stroke-width="7"/>
      <path d="M340 220 Q326 236 338 262" stroke="#000" stroke-opacity="0.2" stroke-width="7"/>
    </g>`;
  const seams = `
    <g fill="none" stroke="${sc}" stroke-width="1.3">
      <path d="M92 76 Q106 118 108 168"/><path d="M308 76 Q294 118 292 168"/>
    </g>`;
  const bands =
    ribbed(39, 288, 85, 294, 84, 310, 38, 304, rib) +
    ribbed(361, 288, 315, 294, 316, 310, 362, 304, rib) +
    `<path d="M108 372 Q200 384 292 372 L292 398 Q200 410 108 398 Z" fill="${rib}"/>
     <g stroke="rgba(0,0,0,0.22)" stroke-width="1" fill="none">${Array.from({ length: 22 }, (_, i) => {
       const x = 112 + i * 8.4;
       return `<path d="M${x.toFixed(1)} 375 L${x.toFixed(1)} 402"/>`;
     }).join("")}</g>
     <path d="M108 372 Q200 384 292 372" fill="none" stroke="rgba(0,0,0,0.3)" stroke-width="1.4"/>`;

  let over = bands;
  if (!hood) {
    over += `
      <path d="M150 52 Q200 ${neck} 250 52" fill="none" stroke="${rib}" stroke-width="13" stroke-linecap="round"/>
      <path d="M150 52 Q200 ${neck} 250 52" fill="none" stroke="rgba(0,0,0,0.22)" stroke-width="1" stroke-dasharray="1.5 2" transform="translate(0,5)"/>`;
  } else if (side === "front") {
    const str = tint(colorHex, d ? 0.75 : 0.55);
    over += `
      <path d="M126 72 C110 30 150 8 200 8 C250 8 290 30 274 72 Q200 146 126 72 Z" fill="${colorHex}" stroke="rgba(0,0,0,0.4)" stroke-width="1.4"/>
      <path d="M126 72 C110 30 150 8 200 8 C250 8 290 30 274 72 Q200 146 126 72 Z" fill="url(#g-light)"/>
      <path d="M148 58 C156 32 244 32 252 58 Q200 116 148 58 Z" fill="${shade(colorHex, 0.62)}"/>
      <path d="M148 58 Q200 116 252 58" fill="none" stroke="${shade(colorHex, 0.12)}" stroke-width="9" stroke-linecap="round"/>
      <path d="M140 66 Q200 138 260 66" fill="none" stroke="rgba(0,0,0,0.25)" stroke-width="1.2" stroke-dasharray="2.5 2.5"/>
      <path d="M180 104 Q172 142 177 176" fill="none" stroke="${str}" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M220 104 Q228 142 223 176" fill="none" stroke="${str}" stroke-width="3.6" stroke-linecap="round"/>
      <rect x="174" y="174" width="7" height="14" rx="2" fill="#1a1a1a"/><rect x="220" y="174" width="7" height="14" rx="2" fill="#1a1a1a"/>
      <path d="M128 304 Q200 296 272 304 L290 374 L110 374 Z" fill="rgba(0,0,0,0.07)" stroke="${sc}" stroke-width="1.4"/>
      <path d="M130 306 Q200 299 270 306" fill="none" stroke="rgba(0,0,0,0.3)" stroke-width="5" ${BLUR}/>`;
  } else {
    over += `
      <path d="M146 50 C116 74 118 160 200 176 C282 160 284 74 254 50 Q200 80 146 50 Z" fill="${shade(colorHex, 0.07)}" stroke="rgba(0,0,0,0.35)" stroke-width="1.3"/>
      <path d="M146 50 C116 74 118 160 200 176 C282 160 284 74 254 50 Q200 80 146 50 Z" fill="url(#g-light)"/>
      <path d="M200 72 L200 175" stroke="${sc}" stroke-width="1.3"/>
      <path d="M152 58 Q200 88 248 58" fill="none" stroke="rgba(0,0,0,0.25)" stroke-width="5" ${BLUR}/>`;
  }
  return { body, inner, folds, seams, over, tex: 1 };
}

function cap({ colorHex }: GarmentOpts) {
  const d = isDark(colorHex);
  const sc = seamStroke(d);
  const crown = "M70 264 C62 126 130 66 200 66 C270 66 338 126 330 264 Q200 292 70 264 Z";
  const visor = "M70 264 Q200 292 330 264 C324 322 272 354 200 356 C128 354 76 322 70 264 Z";
  const body = `${crown} ${visor}`;
  const vcol = shade(colorHex, 0.1);
  const folds = `
    <g ${BLUR} fill="none" stroke-linecap="round">
      <path d="M130 100 Q104 170 100 250" stroke="#fff" stroke-opacity="${d ? 0.1 : 0.35}" stroke-width="16"/>
      <path d="M290 110 Q312 180 308 250" stroke="#000" stroke-opacity="0.22" stroke-width="16"/>
      <path d="M170 76 Q200 70 232 78" stroke="#fff" stroke-opacity="${d ? 0.12 : 0.4}" stroke-width="10"/>
    </g>`;
  const seams = `
    <g fill="none" stroke="${sc}" stroke-width="1.4">
      <path d="M200 66 L200 280"/>
      <path d="M150 74 Q124 170 118 272"/><path d="M250 74 Q276 170 282 272"/>
      <path d="M204 66 L204 280" stroke-dasharray="2.5 2.5"/><path d="M196 66 L196 280" stroke-dasharray="2.5 2.5"/>
    </g>`;
  const over = `
    <path d="${visor}" fill="${vcol}"/>
    <path d="${visor}" fill="url(#g-light)"/>
    <g fill="none" stroke="${d ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.2)"}" stroke-width="1.1" stroke-dasharray="2.5 2.5">
      <path d="M76 284 Q200 312 324 284"/><path d="M84 302 Q200 330 316 302"/><path d="M98 320 Q200 346 302 320"/>
    </g>
    <path d="M70 268 Q200 296 330 268" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="5" ${BLUR}/>
    <path d="M70 264 Q200 292 330 264" fill="none" stroke="${shade(colorHex, 0.2)}" stroke-width="2.2"/>
    <circle cx="200" cy="66" r="7" fill="${shade(colorHex, 0.14)}" stroke="rgba(0,0,0,0.35)" stroke-width="1.2"/>
    <circle cx="156" cy="100" r="3.2" fill="${shade(colorHex, 0.5)}"/><circle cx="244" cy="100" r="3.2" fill="${shade(colorHex, 0.5)}"/>`;
  return { body, inner: "", folds, seams, over, tex: 0.9 };
}

function shopper({ colorHex }: GarmentOpts) {
  const d = isDark(colorHex);
  const sc = seamStroke(d);
  const body = "M86 142 L314 142 L322 394 Q200 402 78 394 Z";
  const edge = shade(colorHex, 0.28);
  const handle = (path: string, w: number, front: boolean) => `
    <path d="${path}" fill="none" stroke="${front ? edge : shade(colorHex, 0.45)}" stroke-width="${w + 4}" stroke-linecap="round"/>
    <path d="${path}" fill="none" stroke="${front ? colorHex : shade(colorHex, 0.2)}" stroke-width="${w}" stroke-linecap="round"/>
    <path d="${path}" fill="none" stroke="rgba(255,255,255,${front ? (d ? 0.14 : 0.4) : 0.1})" stroke-width="2" stroke-linecap="round" stroke-dasharray="${front ? "0" : "3 3"}" transform="translate(-1.5,-1.5)"/>`;
  const folds = `
    <g ${BLUR} fill="none" stroke-linecap="round">
      <path d="M130 170 Q122 280 134 388" stroke="#fff" stroke-opacity="${d ? 0.08 : 0.3}" stroke-width="22"/>
      <path d="M268 170 Q282 280 266 388" stroke="#000" stroke-opacity="0.2" stroke-width="22"/>
      <path d="M96 150 L96 390" stroke="#000" stroke-opacity="0.16" stroke-width="10"/>
      <path d="M304 150 L304 390" stroke="#000" stroke-opacity="0.2" stroke-width="10"/>
      <path d="M92 380 Q200 396 312 380" stroke="#000" stroke-opacity="0.22" stroke-width="12"/>
      <path d="M100 156 Q200 168 300 156" stroke="#000" stroke-opacity="0.22" stroke-width="8"/>
      <path d="M170 250 Q220 260 250 300" stroke="#000" stroke-opacity="0.09" stroke-width="10"/>
    </g>`;
  const seams = `
    <g fill="none" stroke="${sc}" stroke-width="1.3">
      <path d="M88 158 Q200 164 312 158" stroke-dasharray="2.5 2.5"/>
      <path d="M92 386 Q200 394 310 386" stroke-dasharray="2.5 2.5"/>
      <path d="M88 150 L88 388" stroke-dasharray="2.5 2.5"/><path d="M312 150 L312 388" stroke-dasharray="2.5 2.5"/>
    </g>`;
  const over = `
    ${handle("M152 150 C150 70 250 70 248 150", 12, false)}
    ${handle("M126 156 C122 24 278 24 274 156", 14, true)}
    <g stroke="${sc}" stroke-width="1.2" fill="none">
      <rect x="112" y="142" width="28" height="34" rx="1" stroke-dasharray="2.5 2.5"/><path d="M112 142 L140 176 M140 142 L112 176"/>
      <rect x="260" y="142" width="28" height="34" rx="1" stroke-dasharray="2.5 2.5"/><path d="M260 142 L288 176 M288 142 L260 176"/>
    </g>`;
  return { body, inner: "", folds, seams, over, tex: 1.6 };
}

export function garmentSvg(opts: GarmentOpts, uid = "g"): string {
  const { garment, colorHex } = opts;
  const g =
    garment === "t-shirt" ? tshirt(opts)
    : garment === "cap" ? cap(opts)
    : garment === "shopper" ? shopper(opts)
    : sweat(opts);
  const d = isDark(colorHex);
  const cy = garment === "cap" ? 372 : garment === "shopper" ? 412 : 416;
  const rx = garment === "cap" ? 130 : 120;

  return `
  <defs>
    <filter id="g-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter>
    <filter id="g-shadow" x="-25%" y="-15%" width="150%" height="145%"><feDropShadow dx="0" dy="9" stdDeviation="8" flood-color="#000" flood-opacity="0.3"/></filter>
    <filter id="g-tex" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="${garment === "shopper" ? 0.4 : 0.7}" numOctaves="2" seed="4"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.6 -0.62"/>
    </filter>
    <radialGradient id="g-light" cx="50%" cy="28%" r="78%">
      <stop offset="0" stop-color="#fff" stop-opacity="${d ? 0.13 : 0.2}"/>
      <stop offset="0.55" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.3"/>
    </radialGradient>
    <linearGradient id="g-side" x1="0" x2="1">
      <stop offset="0" stop-color="#000" stop-opacity="0.22"/><stop offset="0.22" stop-color="#000" stop-opacity="0"/>
      <stop offset="0.78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.26"/>
    </linearGradient>
    <clipPath id="g-clip"><path d="${g.body}"/></clipPath>
  </defs>
  <ellipse cx="200" cy="${cy}" rx="${rx}" ry="9" fill="rgba(0,0,0,0.2)" ${BLUR}/>
  <g filter="url(#g-shadow)"><path d="${g.body}" fill="${colorHex}"/></g>
  <g clip-path="url(#g-clip)">
    <path d="${g.body}" fill="${colorHex}"/>
    ${g.inner}
    <rect x="0" y="0" width="${VIEW_W}" height="${VIEW_H}" fill="url(#g-light)"/>
    <rect x="0" y="0" width="${VIEW_W}" height="${VIEW_H}" fill="url(#g-side)"/>
    ${g.folds}
    <rect x="0" y="0" width="${VIEW_W}" height="${VIEW_H}" filter="url(#g-tex)" opacity="${(0.09 * g.tex).toFixed(2)}" style="mix-blend-mode:multiply"/>
    ${g.seams}
  </g>
  ${g.over}
  <path d="${g.body}" fill="none" stroke="rgba(0,0,0,0.5)" stroke-width="1.4" stroke-linejoin="round"/>`.replace(/(id="|url\(#)g-/g, `$1${uid}-`);
}
