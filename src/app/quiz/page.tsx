"use client";

import { useState } from "react";
import Link from "next/link";

const QUESTIONS = [
  {
    id: "goal",
    title: "Для чего масло?",
    options: [
      { id: "kitchen", label: "Для кухни и салатов" },
      { id: "care", label: "Для ухода за кожей и волосами" },
      { id: "health", label: "Для повседневного рациона" },
      { id: "gift", label: "В подарок" },
    ],
  },
  {
    id: "taste",
    title: "Какой характер ближе?",
    options: [
      { id: "mild", label: "Мягкий, нейтральный" },
      { id: "bright", label: "Яркий, с характером" },
      { id: "any", label: "Не важно" },
    ],
  },
  {
    id: "volume",
    title: "Какой объём удобнее?",
    options: [
      { id: "care-small", label: "Для ухода: 10–30 мл" },
      { id: "care-mid", label: "Для ухода: 50–100 мл" },
      { id: "try", label: "Попробовать (100 мл)" },
      { id: "home", label: "На семью (200–330 мл)" },
      { id: "stock", label: "Запас (500 мл)" },
    ],
  },
];

function recommend(answers: Record<string, string>) {
  const goal = answers.goal;
  const taste = answers.taste;

  if (goal === "health") {
    return {
      title: "Кедровое, чёрный тмин, конопляное",
      text: "Для повседневного рациона: кедровое, чёрного тмина, конопляное, расторопши, тыквенное, льняное. Это не лекарство — ориентир по составу и вкусу.",
      href: "/products/oils",
    };
  }
  if (goal === "gift") {
    if (taste === "bright") {
      return {
        title: "Знакомство — яркий",
        text: "Конопляное, горчичное или тыквенное. Объём любой — удобно подарить и попробовать характер.",
        href: "/products/oils",
      };
    }
    return {
      title: "Знакомство — мягкий",
      text: "Льняное, кунжутное или расторопши. Спокойный вкус, объём не важен.",
      href: "/products/oils",
    };
  }
  if (goal === "care") {
    if (taste === "bright") {
      return {
        title: "Виноградная косточка, абрикос, конопля",
        text: "Яркие масла для ухода. Удобные объёмы — 10–30 или 50–100 мл.",
        href: "/products/oils",
      };
    }
    return {
      title: "Кедровое, миндальное, шиповник",
      text: "Мягкие и нейтральные для кожи. Берите 10–30 мл, чтобы попробовать, или 50–100 мл на курс.",
      href: "/products/oils",
    };
  }
  if (taste === "bright") {
    return {
      title: "Горчичное, тыквенное, конопляное",
      text: "Яркий вкус для салатов и готовых блюд. Для жарки не берём.",
      href: "/products/oils",
    };
  }
  return {
    title: "Льняное, кунжутное, расторопши",
    text: "Мягкие масла на каждый день — в каши, салаты, выпечку без жарки.",
    href: "/products/oils",
  };
}

export default function QuizPage() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const done = step >= QUESTIONS.length;
  const result = done ? recommend(answers) : null;
  const q = QUESTIONS[step];

  return (
    <main className="max-w-xl mx-auto px-4 py-12">
      <h1 className="text-2xl sm:text-3xl font-semibold mb-2">Какое масло выбрать</h1>
      <p className="text-text-secondary text-sm mb-8">
        Три вопроса — и подсказка. Это не медицинская рекомендация, а ориентир по вкусу и задаче.
      </p>

      {!done && q && (
        <div className="bg-white rounded-[16px] border border-border p-6">
          <div className="text-xs text-text-secondary mb-2">
            Шаг {step + 1} из {QUESTIONS.length}
          </div>
          <h2 className="font-semibold text-lg mb-4">{q.title}</h2>
          <div className="space-y-2">
            {q.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setAnswers((a) => ({ ...a, [q.id]: opt.id }));
                  setStep((s) => s + 1);
                }}
                className="w-full text-left px-4 py-3 rounded-[12px] border border-border hover:border-primary hover:bg-primary/5 transition-colors"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {result && (
        <div className="bg-white rounded-[16px] border border-primary/20 p-6">
          <h2 className="font-semibold text-lg mb-2">{result.title}</h2>
          <p className="text-text-secondary text-sm mb-6">{result.text}</p>
          <Link
            href={result.href}
            className="inline-flex h-12 px-6 items-center rounded-[12px] bg-primary text-white font-medium hover:bg-primary-hover"
          >
            Смотреть масла
          </Link>
          <button
            type="button"
            onClick={() => {
              setStep(0);
              setAnswers({});
            }}
            className="ml-3 text-sm text-primary hover:underline"
          >
            Пройти ещё раз
          </button>
        </div>
      )}
    </main>
  );
}
