import {
  Montserrat, Oswald, Unbounded, Playfair_Display, Caveat, Comfortaa,
  Pacifico, Lobster, Russo_One, Rubik_Mono_One, Marck_Script, Press_Start_2P
} from "next/font/google";

// Усі шрифти мають кирилицю. next/font вимагає літеральних значень у виклику
// (без spread і змінних), тому параметри повторені в кожному рядку.
// preload: false — щоб не вантажити 12 файлів одразу: шрифт підтягується, коли його обирають.
const montserrat = Montserrat({ subsets: ["cyrillic", "latin"], display: "swap", preload: false });
const oswald = Oswald({ subsets: ["cyrillic", "latin"], display: "swap", preload: false });
const unbounded = Unbounded({ subsets: ["cyrillic", "latin"], display: "swap", preload: false });
const playfair = Playfair_Display({ subsets: ["cyrillic", "latin"], display: "swap", preload: false });
const caveat = Caveat({ subsets: ["cyrillic", "latin"], display: "swap", preload: false });
const comfortaa = Comfortaa({ subsets: ["cyrillic", "latin"], display: "swap", preload: false });
const pacifico = Pacifico({ subsets: ["cyrillic", "latin"], weight: "400", display: "swap", preload: false });
const lobster = Lobster({ subsets: ["cyrillic", "latin"], weight: "400", display: "swap", preload: false });
const russo = Russo_One({ subsets: ["cyrillic", "latin"], weight: "400", display: "swap", preload: false });
const rubikMono = Rubik_Mono_One({ subsets: ["cyrillic", "latin"], weight: "400", display: "swap", preload: false });
const marck = Marck_Script({ subsets: ["cyrillic", "latin"], weight: "400", display: "swap", preload: false });
const pressStart = Press_Start_2P({ subsets: ["cyrillic", "latin"], weight: "400", display: "swap", preload: false });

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
  { name: "Зелений", hex: "#2E9E4F" },
  { name: "Помаранчевий", hex: "#F5821F" },
  { name: "Фіолетовий", hex: "#6A0DAD" },
  { name: "Блакитний", hex: "#7EC8E3" },
  { name: "Сірий", hex: "#9B9B9B" }
];

/** Три розміри напису: частка області принта, яку він займає. */
export const TEXT_SIZES: { key: "s" | "m" | "l"; label: string; scale: number }[] = [
  { key: "s", label: "Малий", scale: 0.5 },
  { key: "m", label: "Середній", scale: 0.75 },
  { key: "l", label: "Великий", scale: 1 }
];
