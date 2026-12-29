/** Сроки годности и хранения масел. */
export type ShelfLife = {
  months: number;
  afterOpenMonths: number;
};

export const SHELF_LIFE: Record<string, ShelfLife> = {
  amarantovoe: { months: 4, afterOpenMonths: 2 },
  tykvennoe: { months: 4, afterOpenMonths: 2 },
  ryzhikovoe: { months: 4, afterOpenMonths: 2 },
  kokosovoe: { months: 4, afterOpenMonths: 3 },
  konoplyanoe: { months: 3, afterOpenMonths: 2 },
  "kedrovoe-pokupnoe": { months: 4, afterOpenMonths: 2 },
  "kedrovoe-mestnoe": { months: 4, afterOpenMonths: 2 },
  kunzhutnoe: { months: 4, afterOpenMonths: 2 },
  lnyanoe: { months: 1, afterOpenMonths: 1 },
  makovoe: { months: 4, afterOpenMonths: 2 },
  "abrikosovoy-kostochki": { months: 4, afterOpenMonths: 2 },
  "vinogradnoy-kostochki": { months: 4, afterOpenMonths: 2 },
  gvozdiki: { months: 4, afterOpenMonths: 2 },
  "gretskogo-orekha": { months: 4, afterOpenMonths: 2 },
  kastorovoe: { months: 6, afterOpenMonths: 4 },
  rastoropshi: { months: 4, afterOpenMonths: 2 },
  "semyan-chia": { months: 4, afterOpenMonths: 2 },
  "semyan-shipovnika": { months: 4, afterOpenMonths: 2 },
  "chernogo-tmina-indiya": { months: 5, afterOpenMonths: 3 },
  "chernogo-tmina-efiopiya": { months: 5, afterOpenMonths: 3 },
  mindalnoe: { months: 4, afterOpenMonths: 2 },
  oblepihovoe: { months: 4, afterOpenMonths: 2 },
};

function monthsWord(n: number) {
  if (n === 1) return "месяц";
  if (n >= 2 && n <= 4) return "месяца";
  return "месяцев";
}

export function getShelfLifeText(slug: string): string | null {
  const s = SHELF_LIFE[slug];
  if (!s) return null;
  return `${s.months} ${monthsWord(s.months)} с даты изготовления. После вскрытия храните в холодильнике и используйте в течение ${s.afterOpenMonths} ${monthsWord(s.afterOpenMonths)}.`;
}
