import { OUT_OF_STOCK_LABEL } from "@/shared/lib/stock";

export function OutOfStockOverlay() {
  return (
    <div className="absolute inset-0 z-[5] flex items-center justify-center p-3 pointer-events-none">
      <span className="max-w-[90%] rounded-[12px] border border-border bg-white/95 px-3 py-2 text-center text-sm sm:text-base font-semibold text-primary shadow-sm">
        {OUT_OF_STOCK_LABEL}
      </span>
    </div>
  );
}
