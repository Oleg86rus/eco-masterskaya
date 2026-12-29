/** Фото программ парения. Ключ — slug услуги. */

export const BANYA_SERVICE_IMAGES: Record<string, { src: string; alt: string }> = {
  "gruppovoy-progress": {
    src: "/images/banya/gruppovoy-progress.jpg",
    alt: "Групповой прогрев: трое гостей в деревянной парной, мягкий пар",
  },
  "individualnoe-2ch": {
    src: "/images/banya/individualnoe-2ch.jpg",
    alt: "Индивидуальное парение: отдых на матрасе, пихтовые ветки и полотенца",
  },
  "prodvinutoe-7ch": {
    src: "/images/banya/prodvinutoe-7ch.jpg",
    alt: "Продвинутое парение: томление на матрасе среди дубовых и кленовых веников",
  },
  "оценка-парной": {
    src: "/images/banya/ocenka-parnoy.jpg",
    alt: "Оценка парной: осмотр деревянной парной, печи и полок",
  },
};

export function getBanyaServiceImage(slug: string, fallback?: string[]) {
  const mapped = BANYA_SERVICE_IMAGES[slug];
  if (mapped) return mapped;
  const src = fallback?.[0];
  if (!src) return null;
  return { src, alt: "" };
}
