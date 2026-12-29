/** Пищевая ценность на 100 г — данные Эко-мастерской. */
export type Nutrition = {
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
  acids?: string;
  vitamins?: string;
};

export const NUTRITION: Record<string, Nutrition> = {
  amarantovoe: { kcal: 899, protein: 0, fat: 99.9, carbs: 0 },
  gorchichnoe: { kcal: 884, protein: 0, fat: 100, carbs: 0 },
  kokosovoe: { kcal: 899, protein: 0, fat: 99.9, carbs: 0 },
  konoplyanoe: { kcal: 899, protein: 0, fat: 99.9, carbs: 0 },
  "kedrovoe-pokupnoe": { kcal: 891, protein: 0, fat: 99, carbs: 0 },
  "kedrovoe-mestnoe": { kcal: 891, protein: 0, fat: 99, carbs: 0 },
  kunzhutnoe: { kcal: 899, protein: 0, fat: 99.9, carbs: 0 },
  lnyanoe: { kcal: 898, protein: 0, fat: 99.8, carbs: 0 },
  makovoe: { kcal: 898, protein: 0, fat: 99.8, carbs: 0 },
  "abrikosovoy-kostochki": { kcal: 891, protein: 0, fat: 99, carbs: 0 },
  "vinogradnoy-kostochki": { kcal: 900, protein: 0, fat: 100, carbs: 0 },
  gvozdiki: { kcal: 899, protein: 0, fat: 99.9, carbs: 0 },
  "gretskogo-orekha": { kcal: 898, protein: 0, fat: 99.8, carbs: 0 },
  kastorovoe: { kcal: 898, protein: 0, fat: 99.8, carbs: 0 },
  rastoropshi: { kcal: 882, protein: 0, fat: 98, carbs: 0 },
  "semyan-chia": { kcal: 899, protein: 0, fat: 99.9, carbs: 0 },
  "semyan-shipovnika": { kcal: 898, protein: 0, fat: 99.8, carbs: 0 },
  "chernogo-tmina-indiya": { kcal: 899, protein: 0, fat: 99.9, carbs: 0 },
  "chernogo-tmina-efiopiya": { kcal: 899, protein: 0, fat: 99.9, carbs: 0 },
  mindalnoe: { kcal: 900, protein: 0, fat: 100, carbs: 0 },
  oblepihovoe: { kcal: 891, protein: 0, fat: 99, carbs: 0 },
  ryzhikovoe: { kcal: 898, protein: 0, fat: 99.8, carbs: 0 },
  tykvennoe: { kcal: 896, protein: 0, fat: 99.5, carbs: 0 },
};

export function getNutrition(slug: string) {
  return NUTRITION[slug] || null;
}
