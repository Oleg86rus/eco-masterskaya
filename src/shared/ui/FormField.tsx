import { cn } from "@/shared/lib/utils";

export function fieldClass(error?: string | null, className?: string) {
  return cn(
    "border focus:outline-none",
    error
      ? "border-red-500 !bg-red-50 focus:border-red-500"
      : "border-border focus:border-primary",
    className
  );
}

export function FieldError({
  id,
  message,
}: {
  id?: string;
  message?: string | null;
}) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-sm text-red-600" role="alert">
      {message}
    </p>
  );
}
