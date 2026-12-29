import Image from "next/image";
import { cn } from "@/shared/lib/utils";

export type BadgeKind =
  | "cold-press"
  | "eaeu"
  | "unrefined"
  | "declared"
  | "fresh"
  | "handmade"
  | "natural"
  | "on-order"
  | "check-stock";

const BADGE_LABELS: Record<BadgeKind, string> = {
  "cold-press": "Сыродавленное",
  eaeu: "EAC",
  unrefined: "Без рафинации",
  declared: "Декларировано",
  fresh: "Свежий отжим",
  handmade: "Ручная работа",
  natural: "Натуральный состав",
  "on-order": "Только под заказ",
  "check-stock": "Наличие уточняется",
};

interface ProductBadgesProps {
  categorySlug?: string;
  productName?: string;
  className?: string;
  max?: number;
  size?: "sm" | "md";
}

/**
 * Подбирает бейджи по категории и названию товара.
 * На карточках показываем 2–3 самых сильных.
 */
export function getProductBadges(
  categorySlug?: string,
  productName?: string
): BadgeKind[] {
  const slug = (categorySlug || "").toLowerCase();
  const name = (productName || "").toLowerCase();
  const badges: BadgeKind[] = [];

  const isOil =
    slug === "oils" ||
    name.includes("масло") ||
    name.includes("oil");

  if (isOil) {
    badges.push("cold-press", "eaeu", "unrefined", "fresh", "declared");
  } else if (slug === "soap" || name.includes("мыло")) {
    badges.push("handmade", "natural");
  } else if (slug === "butters" || name.includes("баттер")) {
    badges.push("natural", "handmade");
  } else if (slug === "flour" || name.includes("мука")) {
    badges.push("on-order");
  } else if (slug === "cake" || name.includes("жмых")) {
    badges.push("check-stock");
  }

  // Убираем дубли
  return Array.from(new Set(badges));
}

export function ProductBadges({
  categorySlug,
  productName,
  className,
  max = 3,
  size = "sm",
}: ProductBadgesProps) {
  const badges = getProductBadges(categorySlug, productName).slice(0, max);

  if (badges.length === 0) return null;

  const pill = cn(
    "inline-flex items-center rounded-full bg-white/95 shadow-sm border border-border",
    size === "sm"
      ? "h-5 px-2 text-[10px] sm:text-xs"
      : "h-6 px-2.5 text-xs"
  );

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {badges.map((kind) =>
        kind === "eaeu" ? (
          <span
            key={kind}
            title="Знак EAC"
            className={cn(pill, "justify-center overflow-hidden", size === "sm" ? "px-1.5" : "px-2")}
          >
            <Image
              src="/images/eac.png"
              alt="Знак EAC"
              width={32}
              height={32}
              className="object-contain"
              style={{ width: size === "sm" ? 12 : 14, height: size === "sm" ? 12 : 14 }}
            />
          </span>
        ) : (
          <span
            key={kind}
            className={cn(pill, "font-medium text-primary leading-none")}
          >
            {BADGE_LABELS[kind]}
          </span>
        )
      )}
    </div>
  );
}
