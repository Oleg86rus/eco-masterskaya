"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";
import { Button } from "@/shared/ui/Button";
import { useAuth } from "@/features/auth/model/auth-context";
import {
  ApiBanyaService,
  fetchBanyaService,
  createBanyaService,
  updateBanyaService,
  uploadImage,
} from "@/shared/api/catalog";
import { ApiError } from "@/shared/api/client";
import { SkeletonForm } from "@/shared/ui/Skeleton";
import { FieldError, fieldClass } from "@/shared/ui/FormField";
import { firstError, validatePercent, validatePrice, validateRequired } from "@/shared/lib/field-validation";
import { DiscountFields } from "@/shared/ui/DiscountFields";

export default function AdminBanyaFormPage() {
  const params = useParams();
  const id = String(params.id || "");
  const isNew = id === "new";
  const router = useRouter();
  const { user, token, isAdmin, loading: authLoading } = useAuth();

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; price?: string; discountPercent?: string }>({});

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [duration, setDuration] = useState("");
  const [price, setPrice] = useState("");
  const [masterPrice, setMasterPrice] = useState("");
  const [discountPercent, setDiscountPercent] = useState("");
  const [description, setDescription] = useState("");
  const [includesText, setIncludesText] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState("0");
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (!isAdmin) {
      router.replace("/cabinet");
      return;
    }
    if (!isNew) {
      fetchBanyaService(id)
        .then((s: ApiBanyaService) => {
          setName(s.name);
          setSlug(s.slug);
          setDuration(s.duration || "");
          setPrice(String(s.price ?? ""));
          setMasterPrice(s.masterPrice ? String(s.masterPrice) : "");
          setDiscountPercent(s.discountPercent ? String(s.discountPercent) : "");
          setDescription(s.description || "");
          setIncludesText((s.includes || []).join("\n"));
          setIsActive(s.isActive !== false);
          setSortOrder(String(s.sortOrder ?? 0));
          setImages(s.images || []);
        })
        .catch((e) =>
          setError(e instanceof ApiError ? e.message : "Не удалось загрузить")
        )
        .finally(() => setLoading(false));
    }
  }, [user, isAdmin, authLoading, id, isNew, router]);

  const slugify = (s: string) =>
    s
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9а-я]+/gi, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError("");
    const next = {
      name: validateRequired(name, "Укажите название услуги") ?? undefined,
      price: validatePrice(price) ?? undefined,
      discountPercent: validatePercent(discountPercent, "Скидка") ?? undefined,
    };
    setFieldErrors(next);
    if (firstError(next)) return;

    setSaving(true);

    const body = {
      name: name.trim(),
      slug: slug.trim() || slugify(name),
      duration: duration.trim(),
      price: Number(price) || 0,
      masterPrice: Number(masterPrice) || 0,
      discountPercent: Number(discountPercent) || 0,
      description: description.trim(),
      includes: includesText
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean),
      isActive,
      sortOrder: Number(sortOrder) || 0,
      images,
    };

    try {
      if (isNew) {
        await createBanyaService(body, token);
      } else {
        await updateBanyaService(id, body, token);
      }
      router.push("/admin/banya");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Ошибка сохранения");
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || !user || !isAdmin) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-10">
        <SkeletonForm fields={3} />
      </main>
    );
  }

  if (loading) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-10">
        <SkeletonForm fields={5} />
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: "Админка", href: "/admin" },
          { label: "Парение", href: "/admin/banya" },
          { label: isNew ? "Новая услуга" : "Редактирование" },
        ]}
      />

      <h1 className="text-2xl sm:text-3xl font-semibold mb-6">
        {isNew ? "Добавить услугу парения" : "Редактировать услугу"}
      </h1>

      <form
        onSubmit={save}
        noValidate
        className="space-y-4 bg-white rounded-[16px] border border-border p-5 sm:p-6"
      >
        <div>
          <label className="text-sm font-medium block mb-1">Название *</label>
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setFieldErrors((prev) => ({ ...prev, name: undefined }));
              if (isNew) setSlug(slugify(e.target.value));
            }}
            required
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? "banya-name-error" : undefined}
            className={fieldClass(fieldErrors.name, "w-full h-12 px-4 rounded-[12px] bg-cream")}
          />
          <FieldError id="banya-name-error" message={fieldErrors.name} />
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">Slug</label>
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="w-full h-12 px-4 rounded-[12px] border border-border bg-cream focus:outline-none focus:border-primary"
          />
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">Длительность</label>
          <input
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="2 часа"
            className="w-full h-12 px-4 rounded-[12px] border border-border bg-cream focus:outline-none focus:border-primary"
          />
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">Цена ₽ *</label>
          <input
            type="number"
            min="0"
            value={price}
            onChange={(e) => {
              setPrice(e.target.value);
              setFieldErrors((prev) => ({ ...prev, price: undefined }));
            }}
            required
            aria-invalid={Boolean(fieldErrors.price)}
            aria-describedby={fieldErrors.price ? "banya-price-error" : undefined}
            className={fieldClass(fieldErrors.price, "w-full h-12 px-4 rounded-[12px] bg-cream")}
          />
          <FieldError id="banya-price-error" message={fieldErrors.price} />
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">Цена услуги мастера, ₽</label>
          <p className="text-xs text-text-secondary mb-2">
            Если указать сумму, скидка снимется только с работы мастера, а не со всей цены пакета.
          </p>
          <input
            type="number"
            min="0"
            value={masterPrice}
            onChange={(e) => setMasterPrice(e.target.value)}
            className="w-full h-12 px-4 rounded-[12px] border border-border bg-cream focus:outline-none focus:border-primary"
            placeholder="0"
          />
        </div>

        <DiscountFields
          idPrefix="banya"
          value={discountPercent}
          onChange={(value) => {
            setDiscountPercent(value);
            setFieldErrors((prev) => ({ ...prev, discountPercent: undefined }));
          }}
          error={fieldErrors.discountPercent}
          basePrice={Number(price) || 0}
          masterPrice={Number(masterPrice) || 0}
        />

        <div>
          <label className="text-sm font-medium block mb-1">Описание</label>
          <p className="text-xs text-text-secondary mb-2">
            Абзацы разделяйте пустой строкой. Акценты: **текст**. Пункты списка начинайте с •
          </p>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={10}
            className="w-full px-4 py-3 rounded-[12px] border border-border bg-cream focus:outline-none focus:border-primary resize-none"
          />
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">
            Что входит (каждый пункт с новой строки)
          </label>
          <textarea
            value={includesText}
            onChange={(e) => setIncludesText(e.target.value)}
            rows={4}
            className="w-full px-4 py-3 rounded-[12px] border border-border bg-cream focus:outline-none focus:border-primary resize-none"
          />
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">Фото</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {images.map((url, i) => (
              <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border border-border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => setImages((l) => l.filter((_, idx) => idx !== i))} className="absolute top-0 right-0 bg-black/60 text-white text-xs px-1">×</button>
              </div>
            ))}
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file || !token) return;
              setUploading(true);
              try {
                const res = await uploadImage(file, token);
                setImages((l) => [...l, res.url]);
              } catch (err) {
                alert(err instanceof Error ? err.message : "Ошибка");
              } finally {
                setUploading(false);
              }
            }}
            className="text-sm"
          />
          {uploading && <span className="text-xs text-text-secondary ml-2">Загрузка…</span>}
        </div>

        <div className="flex items-center gap-3">
          <input
            id="active"
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />
          <label htmlFor="active" className="text-sm">
            Активна на сайте
          </label>
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">Сортировка</label>
          <input
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="w-full h-12 px-4 rounded-[12px] border border-border bg-cream focus:outline-none focus:border-primary"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex flex-col sm:flex-row gap-3">
          <Button type="submit" fullWidth disabled={saving}>
            {saving ? "Сохранение…" : "Сохранить"}
          </Button>
          <Link href="/admin/banya" className="flex-1">
            <Button type="button" variant="secondary" fullWidth>
              Отмена
            </Button>
          </Link>
        </div>
      </form>
    </main>
  );
}
