import { Suspense } from "react";
import { connection } from "next/server";
import CategoryPageClient from "./CategoryPageClient";

const CATEGORIES = ["oils", "soap", "butters", "flour", "cake", "drinks"];

async function DynamicMarker() {
  await connection();
  return null;
}

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ category }));
}

export default function CategoryPage() {
  return (
    <>
      <CategoryPageClient />
      <Suspense fallback={null}>
        <DynamicMarker />
      </Suspense>
    </>
  );
}
