"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";
import { AddToCartButton } from "@/features/cart/ui/AddToCartButton";
import { ApiBanyaService, fetchBanyaService } from "@/shared/api/catalog";
import { applyServiceDiscount } from "@/shared/lib/discount";
import { PriceTag } from "@/shared/ui/PriceTag";
import { BanyaDescription } from "@/shared/ui/BanyaDescription";
import { banyaPricePrefix } from "@/shared/lib/banya-description";
import { ApiError } from "@/shared/api/client";
import { Skeleton, SkeletonText } from "@/shared/ui/Skeleton";
import { JsonLd } from "@/shared/ui/JsonLd";
import {
  buildServiceJsonLd,
  buildBreadcrumbJsonLd,
} from "@/shared/lib/product-seo";
import { getBanyaServiceImage } from "@/shared/lib/banya-images";
import { SafeImg } from "@/shared/ui/ProductImage";

export default function BanyaServicePageClient() {
  const params = useParams();
  const slug = String(params.slug || "");
  const [service, setService] = useState<ApiBanyaService | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchBanyaService(slug)
      .then(setService)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Услуга не найдена"));
  }, [slug]);

  if (error) {
    return (
      <main className="max-w-lg mx-auto px-4 py-16 text-center">
        <p className="text-primary font-semibold text-sm mb-2">404</p>
        <h1 className="text-2xl font-semibold mb-3">Услуга не найдена</h1>
        <p className="text-text-secondary mb-6">{error}</p>
        <Link
          href="/banya"
          className="inline-flex h-12 px-6 items-center rounded-[12px] bg-primary text-white font-medium"
        >
          Все услуги парения
        </Link>
      </main>
    );
  }

  if (!service) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-8 sm:py-10" aria-busy="true">
        <Skeleton className="h-4 w-48 mb-6" />
        <Skeleton className="h-8 w-[70%] mb-4" />
        <SkeletonText lines={4} className="mb-6" />
        <Skeleton className="h-12 w-40" />
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
      <JsonLd
        data={[
          buildServiceJsonLd(service),
          buildBreadcrumbJsonLd([
            { name: "Главная", path: "/" },
            { name: "Парение", path: "/banya" },
            { name: service.name },
          ]),
        ]}
      />
      <Breadcrumbs items={[{ label: "Парение", href: "/banya" }, { label: service.name }]} />
      {(() => {
        const photo = getBanyaServiceImage(service.slug, service.images);
        return photo ? (
          <div className="aspect-[16/10] sm:aspect-[2/1] rounded-[16px] overflow-hidden bg-cream mb-6">
            <SafeImg
              src={photo.src}
              alt={photo.alt || service.name}
              className="w-full h-full"
            />
          </div>
        ) : null;
      })()}
      <h1 className="text-2xl sm:text-3xl font-semibold mb-3 break-words">{service.name}</h1>
      <p className="text-text-secondary mb-2">{service.duration}</p>
      <div className="mb-6">
        <PriceTag
          price={service.price}
          discountPercent={service.discountPercent}
          masterPrice={service.masterPrice}
          prefix={banyaPricePrefix(service.slug)}
          size="lg"
        />
      </div>

      <div className="bg-white rounded-[16px] border border-border p-5 sm:p-6 mb-6">
        <h2 className="font-semibold text-lg mb-3">Описание</h2>
        <BanyaDescription text={service.description} />
      </div>

      {service.includes && service.includes.length > 0 && (
        <div className="bg-white rounded-[16px] border border-border p-5 sm:p-6 mb-8">
          <h2 className="font-semibold text-lg mb-3">Что входит</h2>
          <ul className="space-y-2 text-text-secondary">
            {service.includes.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-primary shrink-0">•</span>
                <span className="break-words">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <AddToCartButton
            type="service"
            refId={service._id}
            slug={service.slug}
            name={service.name}
            price={applyServiceDiscount(service).current}
            href={`/banya/${service.slug}`}
            variantLabel={service.duration}
          />
        </div>
        <Link href="/banya" className="flex-1">
          <button className="w-full h-14 rounded-[12px] border-2 border-primary text-primary font-medium hover:bg-primary hover:text-white transition-colors">
            Все услуги
          </button>
        </Link>
      </div>
    </main>
  );
}
