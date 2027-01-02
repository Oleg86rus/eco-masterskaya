"use client";

import { CONTACTS } from "@/shared/lib/constants";

type Props = {
  productName: string;
  className?: string;
};

export function ProductContactButtons({ productName: _productName, className }: Props) {
  const maxLink = CONTACTS.socials.max || "https://max.ru/channel_ecomasterskaya";
  const tgLink = CONTACTS.socials.telegram || "https://t.me/eco_masterskaya";
  const vkLink = CONTACTS.socials.vk || "https://vk.ru/eco_product_surgut";

  return (
    <div className={className}>
      <p className="text-sm text-text-secondary mb-2">Спросить о товаре:</p>
      <div className="flex flex-wrap gap-2">
        <a
          href={maxLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 px-4 items-center rounded-[12px] bg-primary text-white text-sm font-medium hover:bg-primary-hover"
        >
          MAX
        </a>
        <a
          href={tgLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 px-4 items-center rounded-[12px] bg-[#229ED9]/15 text-[#1a7fb3] text-sm font-medium hover:bg-[#229ED9]/25"
        >
          Telegram
        </a>
        <a
          href={vkLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 px-4 items-center rounded-[12px] bg-[#0077FF]/15 text-[#0077FF] text-sm font-medium hover:bg-[#0077FF]/25"
        >
          ВК
        </a>
      </div>
    </div>
  );
}
