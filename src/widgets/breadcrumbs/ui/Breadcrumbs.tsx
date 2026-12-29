import Link from "next/link";
import { BreadcrumbItem } from "@/shared/lib/types";
import { cn } from "@/shared/lib/utils";

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

/**
 * Навигационные хлебные крошки.
 * Помогают вернуться на предыдущие уровни.
 */
export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  if (!items.length) return null;

  return (
    <nav
      aria-label="Хлебные крошки"
      className={cn("text-sm text-text-secondary mb-6 overflow-x-auto", className)}
    >
      <ol className="flex flex-wrap items-center gap-1 min-w-0">
        <li className="shrink-0">
          <Link href="/" className="hover:text-primary transition-colors">
            Главная
          </Link>
        </li>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={index} className="flex items-center gap-1 min-w-0">
              <span className="text-border shrink-0">/</span>
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="hover:text-primary transition-colors truncate max-w-[40vw] sm:max-w-none"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="text-text font-medium truncate max-w-[50vw] sm:max-w-none">
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
