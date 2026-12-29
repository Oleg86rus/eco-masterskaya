import type { Metadata } from "next";
import { SITE_NAME } from "@/shared/lib/seo";

export const metadata: Metadata = {
  title: "Какое масло выбрать",
  description: `Короткий квиз: три вопроса и подсказка, какое сыродавленное масло из ${SITE_NAME} вам ближе.`,
};

export default function QuizLayout({ children }: { children: React.ReactNode }) {
  return children;
}
