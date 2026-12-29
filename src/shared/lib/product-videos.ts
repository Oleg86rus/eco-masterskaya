/** Клипы ВК по отжиму и заготовке. oid группы Эко-мастерской. */
export type VkClip = {
  oid: string;
  id: string;
  title: string;
  slug?: string;
  url: string;
};

const OID = "-221039949";

function clip(id: string, title: string, slug?: string): VkClip {
  return {
    oid: OID,
    id,
    title,
    slug,
    url: `https://vk.ru/clip${OID}_${id}`,
  };
}

export const MAIN_PRESS_VIDEO = {
  oid: OID,
  id: "456239123",
  title: "Отжим масла в бочонке — Эко-мастерская",
  url: `https://vk.ru/video${OID}_456239123`,
};

export const VK_CLIPS: VkClip[] = [
  clip("456239174", "Масло семян шиповника", "semyan-shipovnika"),
  clip("456239159", "Мытьё бочонка"),
  clip("456239144", "Маковое масло", "makovoe"),
  clip("456239140", "Облепиховое масло", "oblepihovoe"),
  clip("456239131", "Масло семян шиповника", "semyan-shipovnika"),
  clip("456239130", "Миндальное масло", "mindalnoe"),
  clip("456239128", "Амарантовое масло", "amarantovoe"),
  clip("456239125", "Масло виноградной косточки", "vinogradnoy-kostochki"),
  clip("456239111", "Какао-масло", "kakao"),
  clip("456239116", "Сбор кедровой шишки", "kedrovoe-mestnoe"),
  clip("456239081", "Масло семян шиповника", "semyan-shipovnika"),
  clip("456239078", "Конопляное масло", "konoplyanoe"),
  clip("456239047", "Масло семян шиповника", "semyan-shipovnika"),
  clip("456239042", "Кокосовое масло", "kokosovoe"),
  clip("456239041", "Облепиховое масло", "oblepihovoe"),
  clip("456239040", "Амарантовое масло", "amarantovoe"),
  clip("456239024", "Шелушение кедровых шишек", "kedrovoe-mestnoe"),
];

export function findProductVideo(_slug: string, _name?: string) {
  return MAIN_PRESS_VIDEO;
}

/** Клипы именно этого масла; если нет — общие про процесс. */
export function findProductClips(slug: string, _name?: string): VkClip[] {
  const own = VK_CLIPS.filter((c) => c.slug === slug);
  if (own.length) return own;
  const process = VK_CLIPS.filter((c) => !c.slug);
  return process.length ? process : VK_CLIPS.slice(0, 2);
}
