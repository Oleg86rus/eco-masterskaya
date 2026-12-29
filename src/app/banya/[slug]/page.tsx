import { Suspense } from "react";
import { connection } from "next/server";
import BanyaServicePageClient from "./BanyaServicePageClient";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

async function DynamicMarker() {
  await connection();
  return null;
}

export async function generateStaticParams() {
  try {
    const res = await fetch(`${API}/banya`);
    if (!res.ok) return [];
    const services = (await res.json()) as { slug: string }[];
    return services.map((service) => ({ slug: service.slug }));
  } catch {
    return [];
  }
}

export default function BanyaServicePage() {
  return (
    <>
      <BanyaServicePageClient />
      <Suspense fallback={null}>
        <DynamicMarker />
      </Suspense>
    </>
  );
}
