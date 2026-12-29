"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/shared/lib/utils";

const PLACEHOLDER = "/images/placeholder.svg";

type Props = {
  src?: string | null;
  alt: string;
  /** fill parent (relative parent required) */
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  priority?: boolean;
  /** soft label under/over placeholder */
  label?: string;
};

/**
 * Картинка товара/категории с тихой заглушкой:
 * — нет src → placeholder
 * — ошибка загрузки → placeholder
 * без битых иконок браузера
 */
export function ProductImage({
  src,
  alt,
  fill,
  width,
  height,
  className,
  imgClassName,
  sizes,
  priority,
  label,
}: Props) {
  const [failed, setFailed] = useState(false);
  const showSrc = src && !failed ? src : PLACEHOLDER;
  const isPlaceholder = !src || failed;

  return (
    <div
      className={cn(
        "overflow-hidden bg-[#F7F3EB]",
        fill ? "absolute inset-0" : "relative",
        className
      )}
    >
      {fill ? (
        <Image
          src={showSrc}
          alt={alt}
          fill
          sizes={sizes || "100vw"}
          priority={priority}
          className={cn(
            "object-cover transition-opacity",
            isPlaceholder ? "object-contain p-6 opacity-90" : "",
            imgClassName
          )}
          onError={() => setFailed(true)}
          unoptimized={showSrc.endsWith(".svg") || showSrc.startsWith("http://localhost")}
        />
      ) : (
        <Image
          src={showSrc}
          alt={alt}
          width={width || 400}
          height={height || 400}
          sizes={sizes}
          priority={priority}
          className={cn(
            "object-cover",
            isPlaceholder ? "object-contain p-4 opacity-90" : "",
            imgClassName
          )}
          onError={() => setFailed(true)}
          unoptimized={showSrc.endsWith(".svg") || showSrc.startsWith("http://localhost")}
        />
      )}
      {isPlaceholder && label && (
        <span className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-xs text-[#9A8B78] px-2">
          {label}
        </span>
      )}
    </div>
  );
}

/** Простой <img> для внешних URL с API (uploads) без next/image config issues */
export function SafeImg({
  src,
  alt,
  title,
  className,
  fit,
}: {
  src?: string | null;
  alt: string;
  title?: string;
  className?: string;
  fit?: string;
}) {
  const [failed, setFailed] = useState(false);
  const show = src && !failed ? src : PLACEHOLDER;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={show}
      alt={alt}
      title={title || alt}
      className={cn(
        !src || failed ? "object-contain p-6 bg-[#F7F3EB]" : fit || "object-cover object-center",
        className
      )}
      onError={() => setFailed(true)}
    />
  );
}
