import { cn } from "@/shared/lib/utils";

type Props = {
  className?: string;
};

/** Базовая «кость» с пульсацией */
export function Skeleton({ className }: Props) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-[12px] bg-border/60",
        className
      )}
      aria-hidden
    />
  );
}

/** Скелетон текстовых строк */
export function SkeletonText({
  lines = 3,
  className,
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)} aria-busy="true" aria-label="Загрузка">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={cn("h-4", i === lines - 1 && lines > 1 ? "w-[66%]" : "w-full")}
        />
      ))}
    </div>
  );
}

/** Карточка товара в сетке */
export function SkeletonCard() {
  return (
    <div className="bg-white rounded-[16px] border border-border overflow-hidden">
      <Skeleton className="aspect-square rounded-none" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-5 w-[75%]" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-9 w-full mt-2" />
      </div>
    </div>
  );
}

/** Страница товара */
export function SkeletonProductPage() {
  return (
    <div className="grid md:grid-cols-2 gap-8 md:gap-10" aria-busy="true" aria-label="Загрузка товара">
      <Skeleton className="aspect-square w-full" />
      <div className="space-y-4">
        <Skeleton className="h-8 w-[75%]" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-[83%]" />
        <Skeleton className="h-12 w-full mt-4" />
        <Skeleton className="h-12 w-full" />
        <div className="pt-6 space-y-2">
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-[66%]" />
        </div>
      </div>
    </div>
  );
}

/** Форма (логин, контакты, админка) */
export function SkeletonForm({ fields = 4 }: { fields?: number }) {
  return (
    <div
      className="space-y-4 bg-white rounded-[16px] border border-border p-5 sm:p-6"
      aria-busy="true"
      aria-label="Загрузка формы"
    >
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-12 w-full" />
        </div>
      ))}
      <Skeleton className="h-12 w-full mt-2" />
    </div>
  );
}

/** Список строк (заказы, таблица) */
export function SkeletonList({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full rounded-[16px]" />
      ))}
    </div>
  );
}

/** Сетка карточек */
export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4" aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
