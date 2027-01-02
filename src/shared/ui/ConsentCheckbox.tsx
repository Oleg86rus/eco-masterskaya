"use client";

import Link from "next/link";

export function ConsentCheckbox({
  id,
  checked,
  onChange,
  error,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="flex items-start gap-3 text-sm text-text-secondary">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-1 h-4 w-4 shrink-0 accent-[var(--primary,#2f6b4f)]"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        <span>
          Даю отдельное{" "}
          <Link href="/legal/consent" className="text-primary hover:underline" target="_blank">
            согласие на обработку персональных данных
          </Link>
          . Порядок обработки описан в{" "}
          <Link href="/legal/privacy" className="text-primary hover:underline" target="_blank">
            политике конфиденциальности
          </Link>
          .
        </span>
      </label>
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
