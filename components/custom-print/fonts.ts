import {
  Montserrat, Oswald, Unbounded, Playfair_Display, Caveat, Comfortaa,
  Pacifico, Lobster, Russo_One, Rubik_Mono_One, Marck_Script, Press_Start_2P
} from "next/font/google";

// Усі шрифти мають кирилицю. preload вимкнено, щоб не вантажити 12 файлів одразу:
// браузер підтягує шрифт, коли його обирають.
const sub = ["cyrillic", "latin"] as ("cyrillic" | "latin")[];
const base = { subsets: sub, display: "swap" as const, preload: false };

const montserrat = Montserrat({ ...base });
const oswald = Oswald({ ...base });
const unbounded = Unbounded({ ...base });
const playfair = Playfair_Display({ ...base });
const caveat = Caveat({ ...base });
const comfortaa = Comfortaa({ ...base });
const pacifico = Pacifico({ ...base, weight: "400" });
const lobster = Lobster({ ...base, weight: "400" });
const russo = Russo_One({ ...base, weight: "400" });
const rubikMono = Rubik_Mono_One({ ...base, weight: "400" });
const marck = Marck_Script({ ...base, weight: "400" });
const pressStart = Press_Start_2P({ ...base, weight: "400" });

export interface PrintFont {
  key: string;
  label: string;
  family: string;
  weight: number;
}

export const PRINT_FONTS: PrintFont[] = [
  { key: "montserrat", label: "Montserrat", family: montserrat.style.fontFamily, weight: 800 },
  { key: "oswald", label: "Oswald", family: oswald.style.fontFamily, weight: 600 },
  { key: "unbounded", label: "Unbounded", family: unbounded.style.fontFamily, weight: 700 },
  { key: "playfair", label: "Playfair", family: playfair.style.fontFamily, weight: 800 },
  { key: "russo", label: "Russo One", family: russo.style.fontFamily, weight: 400 },
  { key: "rubikmono", label: "Rubik Mono", family: rubikMono.style.fontFamily, weight: 400 },
  { key: "comfortaa", label: "Comfortaa", family: comfortaa.style.fontFamily, weight: 700 },
  { key: "caveat", label: "Caveat", family: caveat.style.fontFamily, weight: 700 },
  { key: "marck", label: "Marck Script", family: marck.style.fontFamily, weight: 400 },
  { key: "pacifico", label: "Pacifico", family: pacifico.style.fontFamily, weight: 400 },
  { key: "lobster", label: "Lobster", family: lobster.style.fontFamily, weight: 400 },
  { key: "pixel", label: "Pixel", family: pressStart.style.fontFamily, weight: 400 }
];

/** Кольори напису. null = автоматично (світлий на темному виробі, темний на світлому). */
export const TEXT_COLORS: { name: string; hex: string | null }[] = [
  { name: "Авто", hex: null },
  { name: "Білий", hex: "#F5F2EC" },
  { name: "Чорний", hex: "#111111" },
  { name: "Червоний", hex: "#D0021B" },
  { name: "Жовтий", hex: "#F5C400" },
  { name: "Синій", hex: "#2255A4" },
  { name: "Рожевий", hex: "#F06CA5" },
  { name: "Зелений", hex: "#2E9E4F" }
];
