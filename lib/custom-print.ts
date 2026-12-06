import type { Garment, PrintFormat } from "@/lib/garment-art";

/**
 * Ціна нанесення за ОДНУ сторону, ₴, залежно від формату.
 * ⚠️ Постав свої реальні ціни (з тарифів старого сайту) — зараз це приклад.
 */
export const PRINT_PRICE: Record<PrintFormat, number> = {
  A7: 150,
  A6: 200,
  A5: 250,
  A4: 300,
  A3: 400
};

/**
 * Ціна самого виробу, якщо в шаблоні її немає (кепка, шопер).
 * ⚠️ Приклад — постав свої ціни.
 */
export const BASE_PRICE_FALLBACK: Partial<Record<Garment, number>> = {
  cap: 350,
  shopper: 250
};

/**
 * Для напису замість формату A6…A3 показуємо три розміри. Кожен розмір відповідає
 * формату принта (від нього рахується ціна); scale — наскільки напис заповнює область.
 */
export function textSizeOptions(garment: Garment): { key: "s" | "m" | "l"; label: string; format: PrintFormat; scale: number }[] {
  if (garment === "cap") {
    return [
      { key: "s", label: "Малий", format: "A7", scale: 1 },
      { key: "m", label: "Середній", format: "A6", scale: 0.7 },
      { key: "l", label: "Великий", format: "A6", scale: 1 }
    ];
  }
  return [
    { key: "s", label: "Малий", format: "A6", scale: 1 },
    { key: "m", label: "Середній", format: "A5", scale: 1 },
    { key: "l", label: "Великий", format: "A4", scale: 1 }
  ];
}

/** Які формати й сторони доступні для кожного виробу. */
export const GARMENT_RULES: Record<Garment, { sides: 1 | 2; formats: PrintFormat[]; defaultFormat: PrintFormat }> = {
  "t-shirt": { sides: 2, formats: ["A6", "A5", "A4", "A3"], defaultFormat: "A4" },
  sweatshirt: { sides: 2, formats: ["A6", "A5", "A4", "A3"], defaultFormat: "A4" },
  hoodie: { sides: 2, formats: ["A6", "A5", "A4"], defaultFormat: "A4" },
  cap: { sides: 1, formats: ["A7", "A6"], defaultFormat: "A6" },
  shopper: { sides: 2, formats: ["A6", "A5", "A4"], defaultFormat: "A4" }
};
