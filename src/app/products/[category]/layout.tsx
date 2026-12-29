import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { SITE_NAME } from "@/shared/lib/seo";

async function DynamicMarker() {
  await connection();
  return null;
}

const NAMES: Record<string, { title: string; description: string }> = {
  oils: {
    title: "Сыродавленные масла",
    description:
      "Масла холодного отжима: льняное, кедровое, тыквенное и другие. Собственное производство, Сургут.",
  },
  soap: {
    title: "Натуральное мыло ручной работы",
    description:
      "Мыло ручной работы: марсельское, кастильское, шоколадное, хвойное, на глинтвейне. Эко-мастерская, Сургут.",
  },
  butters: {
    title: "Баттеры",
    description: "Натуральные баттеры с эфирными маслами и без. Эко-мастерская, Сургут.",
  },
  flour: {
    title: "Мука из жмыха",
    description: "Мука из жмыха сыродавленных масел. Полезный продукт Эко-мастерской, Сургут.",
  },
  cake: {
    title: "Жмых",
    description: "Жмых от сыродавленных масел. Эко-мастерская, Сургут.",
  },
  drinks: {
    title: "Ферментированные напитки",
    description: "Ферментированные напитки собственного приготовления. Эко-мастерская, Сургут.",
  },
};

type Props = {
  params: Promise<{ category: string }>;
  children: React.ReactNode;
};

export function generateStaticParams() {
  return Object.keys(NAMES).map((category) => ({ category }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  "use cache";
  const { category } = await params;
  const meta = NAMES[category] || {
    title: "Каталог",
    description: `Продукция ${SITE_NAME}`,
  };
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: `/products/${category}` },
    openGraph: {
      title: `${meta.title} | ${SITE_NAME}`,
      description: meta.description,
    },
  };
}

export default function CategoryLayout({ children }: Props) {
  return (
    <>
      {children}
      <Suspense fallback={null}>
        <DynamicMarker />
      </Suspense>
    </>
  );
}
