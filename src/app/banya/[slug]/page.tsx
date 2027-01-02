import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import BanyaServicePageClient from "./BanyaServicePageClient";
import {
  banyaStaticParams,
  isStaticParamPlaceholder,
} from "@/shared/lib/static-params";

type Props = {
  params: Promise<{ slug: string }>;
};

async function DynamicMarker() {
  await connection();
  return null;
}

export async function generateStaticParams() {
  return banyaStaticParams();
}

export default async function BanyaServicePage({ params }: Props) {
  const { slug } = await params;
  if (isStaticParamPlaceholder(slug)) notFound();

  return (
    <>
      <BanyaServicePageClient />
      <Suspense fallback={null}>
        <DynamicMarker />
      </Suspense>
    </>
  );
}
