"use client";

import { useState } from "react";
import { JsonLd } from "@/shared/ui/JsonLd";
import { FaqItem, buildFaqJsonLd } from "@/shared/lib/faq";
import { cn } from "@/shared/lib/utils";

type Props = {
  items: FaqItem[];
  title?: string;
  className?: string;
};

export function FaqSection({
  items,
  title = "Частые вопросы",
  className,
}: Props) {
  const [open, setOpen] = useState<number | null>(0);

  if (!items.length) return null;

  return (
    <section className={cn("mt-12 sm:mt-16", className)} aria-labelledby="faq-heading">
      <JsonLd data={buildFaqJsonLd(items)} />
      <h2 id="faq-heading" className="text-xl sm:text-2xl font-semibold mb-4 sm:mb-6">
        {title}
      </h2>
      <div className="space-y-2">
        {items.map((item, i) => {
          const isOpen = open === i;
          return (
            <div
              key={i}
              className="bg-white rounded-[16px] border border-border overflow-hidden"
            >
              <button
                type="button"
                className="w-full text-left px-4 sm:px-5 py-4 flex items-start justify-between gap-3"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
              >
                <span className="font-medium break-words">{item.question}</span>
                <span className="text-primary shrink-0 text-xl leading-none">
                  {isOpen ? "−" : "+"}
                </span>
              </button>
              {isOpen && (
                <div className="px-4 sm:px-5 pb-4 text-text-secondary text-sm sm:text-base leading-relaxed break-words border-t border-border/50 pt-3">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
