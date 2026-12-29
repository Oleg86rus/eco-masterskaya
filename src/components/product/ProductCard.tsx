import Link from "next/link";
import { Product } from "@/lib/types";
import { ProductBadges } from "./ProductBadges";
import { productBasePrice } from "@/shared/lib/discount";
import { PriceTag } from "@/shared/ui/PriceTag";

interface ProductCardProps {
  product: Product;
}

/**
 * Карточка товара для каталога.
 * Отображает название, краткое описание, бейджи и цену.
 */
export function ProductCard({ product }: ProductCardProps) {
  const minPrice = productBasePrice(product) || null;

  return (
    <Link
      href={`/products/${product.categoryId}/${product.slug}`}
      className="group bg-white rounded-[16px] overflow-hidden border border-[var(--color-border)] hover:shadow-md transition-shadow flex flex-col relative"
    >
      {/* Image */}
      <div className="aspect-square bg-[var(--color-cream)] flex items-center justify-center text-[var(--color-text-secondary)] text-sm relative">
        Фото
        <div className="absolute top-2 left-2 max-w-[70%]">
          <ProductBadges
            categorySlug={product.categoryId}
            productName={product.name}
            max={2}
          />
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-semibold text-lg group-hover:text-[var(--color-primary)] transition-colors">
          {product.name}
        </h3>
        <p className="text-sm text-[var(--color-text-secondary)] mt-1 line-clamp-2">
          {product.shortDescription}
        </p>
        <div className="mt-auto pt-3">
          {minPrice && minPrice > 0 ? (
            <PriceTag
              price={minPrice}
              discountPercent={product.discountPercent}
              prefix={product.fixedPrice ? "" : "от "}
            />
          ) : (
            <span className="font-semibold text-[var(--color-primary)]">Цена по запросу</span>
          )}
        </div>
      </div>
    </Link>
  );
}
