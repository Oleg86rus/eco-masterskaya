"use client";

import { FieldError, fieldClass } from "@/shared/ui/FormField";
import { applyServiceDiscount } from "@/shared/lib/discount";
import { formatPrice } from "@/shared/lib/utils";

export function DiscountFields({
  value,
  onChange,
  error,
  basePrice,
  masterPrice,
  idPrefix,
}: {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  basePrice?: number;
  masterPrice?: number;
  idPrefix: string;
}) {
  const preview = applyServiceDiscount({
    price: basePrice || 0,
    discountPercent: Number(value) || 0,
    masterPrice,
  });

  return (
    <div className="border-t border-border pt-4">
      <label className="text-sm font-medium block mb-1" htmlFor={`${idPrefix}-discount`}>
        Скидка на эту позицию, %
      </label>
      <p className="text-xs text-text-secondary mb-2">
        Укажите процент и сохраните. Чтобы снять скидку, очистите поле или нажмите «Убрать скидку».
      </p>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          id={`${idPrefix}-discount`}
          type="number"
          min="0"
          max="100"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${idPrefix}-discount-error` : undefined}
          className={fieldClass(error, "w-full sm:w-40 h-12 px-4 rounded-[12px] bg-cream")}
          placeholder="0"
        />
        <button
          type="button"
          onClick={() => onChange("")}
          className="h-12 px-4 rounded-[12px] border border-border text-sm hover:border-primary"
        >
          Убрать скидку
        </button>
      </div>
      <FieldError id={`${idPrefix}-discount-error`} message={error} />
      {preview.hasDiscount && (basePrice || 0) > 0 && (
        <p className="text-sm text-text-secondary mt-2">
          Цена со скидкой: {formatPrice(preview.current)} вместо {formatPrice(preview.base)}
          {masterPrice && masterPrice > 0 ? " — процент только от услуги мастера" : ""}
        </p>
      )}
    </div>
  );
}
