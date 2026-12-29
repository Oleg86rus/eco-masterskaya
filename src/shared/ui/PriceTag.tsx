import { applyServiceDiscount } from "@/shared/lib/discount";
import { formatPrice } from "@/shared/lib/utils";

export function PriceTag({
  price,
  discountPercent,
  masterPrice,
  prefix = "",
  className = "",
  size = "md",
}: {
  price: number;
  discountPercent?: number;
  masterPrice?: number;
  prefix?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const sale = applyServiceDiscount({ price, discountPercent, masterPrice });
  const currentClass =
    size === "lg" ? "text-2xl font-semibold text-primary" : size === "sm" ? "font-semibold text-primary" : "font-semibold text-primary";

  if (price <= 0) {
    return <span className={className}>Цена по запросу</span>;
  }

  if (!sale.hasDiscount) {
    return (
      <span className={`${currentClass} ${className}`.trim()}>
        {prefix}
        {formatPrice(sale.current)}
      </span>
    );
  }

  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-2 gap-y-1 ${className}`.trim()}>
      <span className="inline-block text-xs font-medium text-white bg-primary px-2 py-0.5 rounded-full">
        {sale.label}
      </span>
      <span className={currentClass}>
        {prefix}
        {formatPrice(sale.current)}
      </span>
      <span className="text-sm text-text-secondary line-through">{formatPrice(sale.base)}</span>
    </span>
  );
}
