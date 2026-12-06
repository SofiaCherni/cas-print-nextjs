/**
 * Макети виробів на сторінці «Створити свій» — це фото з public/custom-print/mockups.
 * Кожне фото — «карта світлотіні» (сіре зображення з прозорим тлом). Колір виробу
 * накладається в браузері, тож один файл підходить для всіх кольорів.
 *
 * Усі координати нижче — у пікселях ОРИГІНАЛЬНОГО фото; у координати макета (viewBox
 * 400×440) вони перераховуються у getLayout().
 */

export type Garment = "t-shirt" | "sweatshirt" | "hoodie" | "cap" | "shopper";
export type Side = "front" | "back";
export type PrintFormat = "A7" | "A6" | "A5" | "A4" | "A3";
/** classic = звичайний крій, oversize = оверсайз (футболка й худі мають обидва фото). */
export type Variant = "classic" | "oversize";

export const VIEW_W = 400;
export const VIEW_H = 440;

function rgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
/** Дуже темні кольори трохи світлішаємо: на «чистому» чорному множенні складки зникають. */
export function liftDark(hex: string): string {
  const [r, g, b] = rgb(hex);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const t = Math.max(0, Math.min(0.12, (0.28 - lum) * 0.5));
  const f = (v: number) => Math.round(v + (255 - v) * t).toString(16).padStart(2, "0");
  return `#${f(r)}${f(g)}${f(b)}`;
}

export function isDark(hex: string): boolean {
  const [r, g, b] = rgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.5;
}

interface PhotoDef {
  file: string;
  /** Розмір оригіналу, px. */
  w: number;
  h: number;
  /** Центр і ширина тулуба (для шопера — полотна), px. */
  cx: number;
  torsoW: number;
  /** Де можна розміщувати принт по вертикалі та де він стоїть спочатку, px. */
  y0: number;
  y1: number;
  top: number;
  /** Необов'язкові межі по горизонталі (за замовчуванням — тулуб). */
  x0?: number;
  x1?: number;
}

const D = "/custom-print/mockups/";

function def(garment: Garment, variant: Variant, side: Side): PhotoDef {
  const back = side === "back";
  switch (garment) {
    case "t-shirt":
      return variant === "oversize"
        ? { file: D + (back ? "tshirt-over-back" : "tshirt-over") + ".webp", w: 1440, h: 1412, cx: 710, torsoW: 880, y0: back ? 260 : 300, y1: 1290, top: back ? 340 : 380 }
        : { file: D + (back ? "tshirt-back" : "tshirt") + ".webp", w: 1440, h: 1376, cx: 720, torsoW: 850, y0: back ? 220 : 260, y1: 1270, top: back ? 300 : 345 };
    case "sweatshirt":
      return { file: D + (back ? "sweatshirt-back" : "sweatshirt") + ".webp", w: 1085, h: 1136, cx: 541, torsoW: 600, y0: back ? 200 : 220, y1: 960, top: back ? 260 : 280 };
    case "hoodie":
      return variant === "oversize"
        ? { file: D + (back ? "hoodie-over-back" : "hoodie-over") + ".webp", w: 1108, h: 1143, cx: 554, torsoW: 560, y0: back ? 400 : 330, y1: back ? 940 : 730, top: back ? 430 : 345 }
        : { file: D + (back ? "hoodie-back" : "hoodie") + ".webp", w: 777, h: 1019, cx: 387, torsoW: 470, y0: back ? 340 : 330, y1: back ? 880 : 660, top: back ? 360 : 340 };
    case "cap":
      return { file: D + "cap.webp", w: 823, h: 820, cx: 411, torsoW: 420, y0: 130, y1: 520, top: 250, x0: 200, x1: 622 };
    case "shopper":
      // Шопер лише чорний (як на старому сайті): фото показуємо як є. Спина сумки така сама, як і перед.
      // torsoW умовна: 606 px дає A4 ≈ 55% ширини полотна (шопер 38 см, A4 21 см).
      return { file: D + "tote.webp", w: 589, h: 831, cx: 298, torsoW: 606, y0: 200, y1: 790, top: 260, x0: 40, x1: 556 };
  }
}

// Частка ширини тулуба, яку займає формат. A4 ≈ 49% — як на старому сайті.
const SHEET_FRAC: Record<"A6" | "A5" | "A4" | "A3", number> = { A6: 0.245, A5: 0.345, A4: 0.49, A3: 0.69 };
// Кепка: принт горизонтальний, розміри в px оригіналу.
const CAP_BOX: Record<"A7" | "A6", { w: number; h: number }> = { A7: { w: 230, h: 160 }, A6: { w: 330, h: 225 } };

export interface Layout {
  src: string;
  /** multiply — біле фото множиться на колір; shade — сіра карта світлотіні; photo — фото як є (шопер лише чорний). */
  mode: "multiply" | "shade" | "photo";
  /** Положення фото в координатах макета. */
  image: { x: number; y: number; w: number; h: number };
  /** Межі руху принта й початковий верх, координати макета. */
  area: { x0: number; x1: number; y0: number; y1: number; top: number; cx: number };
  /** Розмір області принта, координати макета. */
  box: { w: number; h: number };
  shadow: { cx: number; cy: number; rx: number };
}

export function getLayout(garment: Garment, variant: Variant, side: Side, format: PrintFormat): Layout {
  const d = def(garment, variant, side);
  const s = Math.min(380 / d.w, 404 / d.h);
  const ox = (VIEW_W - d.w * s) / 2;
  const oy = (VIEW_H - d.h * s) / 2 - 2;
  const X = (px: number) => ox + px * s;
  const Y = (py: number) => oy + py * s;

  let bw: number, bh: number;
  if (garment === "cap") {
    const b = CAP_BOX[format === "A7" ? "A7" : "A6"];
    bw = b.w; bh = b.h;
  } else {
    bw = SHEET_FRAC[format === "A7" ? "A6" : format] * d.torsoW;
    bh = bw * 1.414;
  }
  const inset = garment === "cap" || garment === "shopper" ? 0 : d.torsoW * 0.03;
  const x0 = d.x0 ?? d.cx - d.torsoW / 2 + inset;
  const x1 = d.x1 ?? d.cx + d.torsoW / 2 - inset;

  return {
    src: d.file,
    mode: garment === "shopper" ? "photo" : "multiply",
    image: { x: ox, y: oy, w: d.w * s, h: d.h * s },
    area: { x0: X(x0), x1: X(x1), y0: Y(d.y0), y1: Y(d.y1), top: Y(d.top), cx: X(d.cx) },
    box: { w: bw * s, h: bh * s },
    shadow: { cx: ox + (d.w * s) / 2, cy: oy + d.h * s - 3, rx: d.w * s * 0.36 }
  };
}
