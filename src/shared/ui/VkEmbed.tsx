"use client";

import { useState } from "react";

type Props = {
  oid: string;
  id: string;
  title: string;
  className?: string;
};

/** Ленивая вставка видео ВКонтакте: плеер грузится по клику. */
export function VkEmbed({ oid, id, title, className = "" }: Props) {
  const [playing, setPlaying] = useState(false);
  const src = `https://vk.com/video_ext.php?oid=${oid}&id=${id}&hd=2&autoplay=1`;

  return (
    <div className={`relative aspect-video rounded-[16px] overflow-hidden bg-cream ${className}`}>
      {playing ? (
        <iframe
          src={src}
          title={title}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 w-full h-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="absolute inset-0 w-full h-full group bg-primary/10"
          aria-label={`Смотреть: ${title}`}
        >
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-primary">
            <span className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="#2F5D45" aria-hidden>
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
            <span className="text-sm font-medium">{title}</span>
          </span>
        </button>
      )}
    </div>
  );
}
