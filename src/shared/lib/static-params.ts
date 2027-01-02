/** Заглушка для Cache Components: пустой generateStaticParams ломает next build. */
export const STATIC_PARAM_PLACEHOLDER = "__placeholder__";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export function isStaticParamPlaceholder(...values: Array<string | undefined>) {
  return values.some((value) => value === STATIC_PARAM_PLACEHOLDER);
}

async function fetchCatalogList<T>(path: string): Promise<T[]> {
  try {
    const res = await fetch(`${API}${path}`);
    if (!res.ok) return [];
    const data = (await res.json()) as T[];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

/** Slug услуг парения. Если API недоступен или список пуст — одна заглушка. */
export async function banyaStaticParams() {
  const services = await fetchCatalogList<{ slug?: string }>("/banya");
  const params = services
    .map((service) => service.slug)
    .filter((slug): slug is string => Boolean(slug))
    .map((slug) => ({ slug }));
  return params.length > 0 ? params : [{ slug: STATIC_PARAM_PLACEHOLDER }];
}

/** Пары категория/товар. Если API недоступен или каталог пуст — одна заглушка. */
export async function productStaticParams() {
  const products = await fetchCatalogList<{
    slug?: string;
    category?: { slug?: string } | string;
  }>("/products");
  const params = products
    .map((product) => {
      const category =
        typeof product.category === "object" ? product.category?.slug : "";
      return category && product.slug
        ? { category, slug: product.slug }
        : null;
    })
    .filter((item): item is { category: string; slug: string } => Boolean(item));
  return params.length > 0
    ? params
    : [{ category: STATIC_PARAM_PLACEHOLDER, slug: STATIC_PARAM_PLACEHOLDER }];
}
