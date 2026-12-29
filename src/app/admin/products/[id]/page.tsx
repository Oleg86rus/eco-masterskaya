"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";
import { Button } from "@/shared/ui/Button";
import { useAuth } from "@/features/auth/model/auth-context";
import {
  ApiCategory,
  ApiProduct,
  ApiVariant,
  fetchCategories,
  fetchProduct,
  createProduct,
  updateProduct,
  uploadImage,
} from "@/shared/api/catalog";
import { ApiError } from "@/shared/api/client";
import { SkeletonForm } from "@/shared/ui/Skeleton";
import { FieldError, fieldClass } from "@/shared/ui/FormField";
import { firstError, validatePercent, validatePrice, validateRequired } from "@/shared/lib/field-validation";
import { DiscountFields } from "@/shared/ui/DiscountFields";
import { productBasePrice } from "@/shared/lib/discount";
import { isProductOutOfStock } from "@/shared/lib/stock";

type VariantForm = {
  _id?: string;
  volume?: string;
  weight?: string;
  unit: "ml" | "g" | "pcs";
  price: string;
  inStock: boolean;
};

const emptyVariant = (): VariantForm => ({
  unit: "ml",
  volume: "",
  weight: "",
  price: "",
  inStock: true,
});

export default function AdminProductFormPage() {
  const params = useParams();
  const id = String(params.id || "");
  const isNew = id === "new";
  const router = useRouter();
  const { user, token, isAdmin, loading: authLoading } = useAuth();

  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [imageUrl, setImageUrl] = useState("");

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [categorySlug, setCategorySlug] = useState("oils");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [composition, setComposition] = useState("");
  const [fixedPrice, setFixedPrice] = useState("");
  const [discountPercent, setDiscountPercent] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [outOfStock, setOutOfStock] = useState(false);
  const [sortOrder, setSortOrder] = useState("0");
  const [variants, setVariants] = useState<VariantForm[]>([]);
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
    fetchCategories(true)
      .then((c) => {
        setCategories(c);
        if (c.length) setCategoryId((current) => current || c[0]._id);
      })
      .catch(() => {});

    if (!isNew && token) {
      fetchProduct(id)
        .then((p: ApiProduct) => {
          setName(p.name);
          setSlug(p.slug);
          setCategoryId(
            typeof p.category === "object" ? p.category._id : String(p.category)
          );
          if (typeof p.category === "object" && p.category?.slug) {
            setCategorySlug(p.category.slug);
          }
          setShortDescription(p.shortDescription || "");
          setDescription(p.description || "");
          setComposition(p.composition || "");
          setFixedPrice(
            p.fixedPrice != null && p.fixedPrice > 0 ? String(p.fixedPrice) : ""
          );
          setDiscountPercent(p.discountPercent ? String(p.discountPercent) : "");
          setIsActive(p.isActive !== false);
          setOutOfStock(isProductOutOfStock(p));
          setSortOrder(String(p.sortOrder ?? 0));
          setImages(p.images || []);
          setVariants(
            (p.variants || []).map((v: ApiVariant) => ({
              _id: v._id,
              volume: v.volume != null ? String(v.volume) : "",
              weight: v.weight != null ? String(v.weight) : "",
              unit: v.unit || "ml",
              price: String(v.price ?? ""),
              inStock: v.inStock !== false,
            }))
          );
        })
        .catch((e) =>
          setError(e instanceof ApiError ? e.message : "Не удалось загрузить")
        )
        .finally(() => setLoading(false));
    }
  }, [user, isAdmin, authLoading, token, id, isNew, router]);

  const slugify = (s: string) =>
    s
      .toLowerCase()
      .trim()
      .replace(/[ё]/g, "e")
      .replace(/[^a-z0-9а-я]+/gi, "-")
      .replace(/[а-я]/gi, (ch) => {
        const map: Record<string, string> = {
          а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ж: "zh",
          з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n",
          о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f",
          х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y",
          ь: "", э: "e", ю: "yu", я: "ya",
        };
        return map[ch] || "";
      })
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

  const onNameChange = (v: string) => {
    setName(v);
    if (isNew || !slug) setSlug(slugify(v));
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError("");
    const nextErrors: Record<string, string> = {};
    const nameError = validateRequired(name, "Укажите название товара");
    if (nameError) nextErrors.name = nameError;
    if (!categoryId) nextErrors.category = "Выберите категорию";
    if (fixedPrice.trim()) {
      const priceError = validatePrice(fixedPrice);
      if (priceError) nextErrors.fixedPrice = priceError;
    }
    variants.forEach((variant, idx) => {
      const priceError = validatePrice(variant.price, "Укажите цену варианта");
      if (priceError) nextErrors[`variant-${idx}-price`] = priceError;
    });
    const discountError = validatePercent(discountPercent, "Скидка");
    if (discountError) nextErrors.discountPercent = discountError;
    setFieldErrors(nextErrors);
    if (firstError(nextErrors)) return;

    setSaving(true);

    const body: Record<string, unknown> = {
      name: name.trim(),
      slug: slug.trim() || slugify(name),
      category: categoryId,
      shortDescription: shortDescription.trim(),
      description: description.trim(),
      composition: composition.trim(),
      isActive,
      inStock: !outOfStock,
      sortOrder: Number(sortOrder) || 0,
      discountPercent: Number(discountPercent) || 0,
      images,
      variants: variants
        .filter((v) => v.price !== "")
        .map((v) => ({
          ...(v._id ? { _id: v._id } : {}),
          unit: v.unit,
          price: Number(v.price) || 0,
          inStock: v.inStock,
          ...(v.volume ? { volume: Number(v.volume) } : {}),
          ...(v.weight ? { weight: Number(v.weight) } : {}),
        })),
    };

    if (fixedPrice.trim()) {
      body.fixedPrice = Number(fixedPrice);
    } else {
      body.fixedPrice = undefined;
    }

    try {
      if (isNew) {
        await createProduct(body as Partial<ApiProduct>, token);
      } else {
        await updateProduct(id, body as Partial<ApiProduct>, token);
      }
      router.push("/admin/products");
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
          { label: "Товары", href: "/admin/products" },
          { label: isNew ? "Новый товар" : "Редактирование" },
        ]}
      />

      <h1 className="text-2xl sm:text-3xl font-semibold mb-6">
        {isNew ? "Добавить товар" : "Редактировать товар"}
      </h1>

      <form onSubmit={save} noValidate className="space-y-4 bg-white rounded-[16px] border border-border p-5 sm:p-6">
        <div>
          <label className="text-sm font-medium block mb-1">Название *</label>
          <input
            value={name}
            onChange={(e) => {
              onNameChange(e.target.value);
              setFieldErrors((prev) => ({ ...prev, name: "" }));
            }}
            required
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? "product-name-error" : undefined}
            className={fieldClass(fieldErrors.name, "w-full h-12 px-4 rounded-[12px] bg-cream")}
          />
          <FieldError id="product-name-error" message={fieldErrors.name} />
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">Slug (URL)</label>
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="w-full h-12 px-4 rounded-[12px] border border-border bg-cream focus:outline-none focus:border-primary"
            placeholder="lnyanoe"
          />
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">Категория *</label>
          <select
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setFieldErrors((prev) => ({ ...prev, category: "" }));
              const c = categories.find((x) => x._id === e.target.value);
              if (c?.slug) setCategorySlug(c.slug);
            }}
            required
            aria-invalid={Boolean(fieldErrors.category)}
            aria-describedby={fieldErrors.category ? "product-category-error" : undefined}
            className={fieldClass(fieldErrors.category, "w-full h-12 px-4 rounded-[12px] bg-cream")}
          >
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
          <FieldError id="product-category-error" message={fieldErrors.category} />
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">Краткое описание</label>
          <input
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            className="w-full h-12 px-4 rounded-[12px] border border-border bg-cream focus:outline-none focus:border-primary"
          />
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">Описание</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="w-full px-4 py-3 rounded-[12px] border border-border bg-cream focus:outline-none focus:border-primary resize-none"
          />
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">Состав</label>
          <textarea
            value={composition}
            onChange={(e) => setComposition(e.target.value)}
            rows={2}
            className="w-full px-4 py-3 rounded-[12px] border border-border bg-cream focus:outline-none focus:border-primary resize-none"
          />
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">
            Фиксированная цена (₽) — для мыла/баттера без вариантов
          </label>
          <input
            type="number"
            min="0"
            value={fixedPrice}
            onChange={(e) => {
              setFixedPrice(e.target.value);
              setFieldErrors((prev) => ({ ...prev, fixedPrice: "" }));
            }}
            aria-invalid={Boolean(fieldErrors.fixedPrice)}
            aria-describedby={fieldErrors.fixedPrice ? "product-fixed-price-error" : undefined}
            className={fieldClass(fieldErrors.fixedPrice, "w-full h-12 px-4 rounded-[12px] bg-cream")}
            placeholder="Оставьте пустым, если есть варианты объёма"
          />
          <FieldError id="product-fixed-price-error" message={fieldErrors.fixedPrice} />
        </div>

        <DiscountFields
          idPrefix="product"
          value={discountPercent}
          onChange={(value) => {
            setDiscountPercent(value);
            setFieldErrors((prev) => ({ ...prev, discountPercent: "" }));
          }}
          error={fieldErrors.discountPercent}
          basePrice={productBasePrice({
            fixedPrice: fixedPrice.trim() ? Number(fixedPrice) : undefined,
            variants: variants.map((v) => ({ price: Number(v.price) || 0 })),
          })}
        />

        <div className="flex items-center gap-3">
          <input
            id="active"
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="w-4 h-4"
          />
          <label htmlFor="active" className="text-sm">
            Активен (виден на сайте)
          </label>
        </div>

        <div className="flex items-center gap-3">
          <input
            id="out-of-stock"
            type="checkbox"
            checked={outOfStock}
            onChange={(e) => setOutOfStock(e.target.checked)}
            className="w-4 h-4"
          />
          <label htmlFor="out-of-stock" className="text-sm">
            Нет в наличии
          </label>
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">Порядок сортировки</label>
          <input
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="w-full h-12 px-4 rounded-[12px] border border-border bg-cream focus:outline-none focus:border-primary"
          />
        </div>

        {/* Images */}
        <div className="border-t border-border pt-4">
          <h2 className="font-semibold mb-2">Фотографии</h2>
          <p className="text-xs text-text-secondary mb-3">
            Загрузите файл или вставьте URL картинки.
          </p>
          <div className="flex flex-wrap gap-3 mb-3">
            {images.map((url, i) => (
              <div key={i} className="relative w-24 h-24 rounded-[12px] overflow-hidden border border-border bg-cream">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = "/images/placeholder.svg"; }} />
                <button
                  type="button"
                  onClick={() => setImages((list) => list.filter((_, idx) => idx !== i))}
                  className="absolute top-1 right-1 bg-black/60 text-white text-xs px-1.5 rounded"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file || !token) return;
                setUploading(true);
                try {
                  const res = await uploadImage(file, token);
                  setImages((list) => [...list, res.url]);
                } catch (err) {
                  alert(err instanceof Error ? err.message : "Ошибка загрузки");
                } finally {
                  setUploading(false);
                  e.target.value = "";
                }
              }}
              className="text-sm"
            />
            <button
              type="button"
              disabled={uploading}
              className="text-sm text-primary"
            >
              {uploading ? "Загрузка…" : ""}
            </button>
          </div>
          <div className="mt-2 flex gap-2">
            <input
              id="img-url"
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                setFieldErrors((prev) => ({ ...prev, imageUrl: "" }));
              }}
              placeholder="https://… или вставьте URL"
              aria-invalid={Boolean(fieldErrors.imageUrl)}
              aria-describedby={fieldErrors.imageUrl ? "product-image-url-error" : undefined}
              className={fieldClass(fieldErrors.imageUrl, "flex-1 h-10 px-3 rounded-[10px] bg-cream text-sm")}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  const v = imageUrl.trim();
                  if (!v) {
                    setFieldErrors((prev) => ({ ...prev, imageUrl: "Вставьте URL изображения" }));
                    return;
                  }
                  setImages((list) => [...list, v]);
                  setImageUrl("");
                }
              }}
            />
            <button
              type="button"
              className="text-sm px-3 rounded-[10px] border border-primary text-primary"
              onClick={() => {
                const v = imageUrl.trim();
                if (!v) {
                  setFieldErrors((prev) => ({ ...prev, imageUrl: "Вставьте URL изображения" }));
                  return;
                }
                setImages((list) => [...list, v]);
                setImageUrl("");
              }}
            >
              + URL
            </button>
          </div>
          <FieldError id="product-image-url-error" message={fieldErrors.imageUrl} />
        </div>

        {/* Variants */}
        <div className="border-t border-border pt-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Варианты (объём / вес)</h2>
            <button
              type="button"
              onClick={() => setVariants((v) => [...v, emptyVariant()])}
              className="text-sm text-primary hover:underline"
            >
              + Добавить вариант
            </button>
          </div>

          {variants.length === 0 && (
            <p className="text-sm text-text-secondary mb-2">
              Нет вариантов — используйте фиксированную цену выше.
            </p>
          )}

          <div className="space-y-3">
            {variants.map((v, idx) => (
              <div
                key={idx}
                className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-3 rounded-[12px] border border-border bg-cream/50"
              >
                <input
                  placeholder="мл"
                  value={v.volume}
                  onChange={(e) => {
                    const next = [...variants];
                    next[idx] = { ...v, volume: e.target.value, unit: "ml" };
                    setVariants(next);
                  }}
                  className="h-10 px-3 rounded-[10px] border border-border bg-white text-sm"
                />
                <input
                  placeholder="г"
                  value={v.weight}
                  onChange={(e) => {
                    const next = [...variants];
                    next[idx] = { ...v, weight: e.target.value, unit: "g" };
                    setVariants(next);
                  }}
                  className="h-10 px-3 rounded-[10px] border border-border bg-white text-sm"
                />
                <div>
                  <input
                    placeholder="Цена ₽"
                    type="number"
                    min="0"
                    value={v.price}
                    onChange={(e) => {
                      const next = [...variants];
                      next[idx] = { ...v, price: e.target.value };
                      setVariants(next);
                      setFieldErrors((prev) => ({ ...prev, [`variant-${idx}-price`]: "" }));
                    }}
                    aria-invalid={Boolean(fieldErrors[`variant-${idx}-price`])}
                    aria-describedby={fieldErrors[`variant-${idx}-price`] ? `variant-${idx}-price-error` : undefined}
                    className={fieldClass(fieldErrors[`variant-${idx}-price`], "h-10 w-full px-3 rounded-[10px] bg-white text-sm")}
                    required
                  />
                  <FieldError id={`variant-${idx}-price-error`} message={fieldErrors[`variant-${idx}-price`]} />
                </div>
                <label className="flex items-center gap-2 text-sm px-1">
                  <input
                    type="checkbox"
                    checked={v.inStock}
                    onChange={(e) => {
                      const next = [...variants];
                      next[idx] = { ...v, inStock: e.target.checked };
                      setVariants(next);
                    }}
                  />
                  В наличии
                </label>
                <button
                  type="button"
                  onClick={() => setVariants((list) => list.filter((_, i) => i !== idx))}
                  className="text-sm text-red-600 hover:underline"
                >
                  Удалить
                </button>
              </div>
            ))}
          </div>
        </div>

        {error && <p className="text-sm text-red-600 break-words">{error}</p>}

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Button type="submit" fullWidth disabled={saving} className="sm:flex-1">
            {saving ? "Сохранение…" : "Сохранить"}
          </Button>
          <Link href="/admin/products" className="flex-1">
            <Button type="button" variant="secondary" fullWidth>
              Отмена
            </Button>
          </Link>
        </div>
        {!isNew && (
          <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-border mt-4">
            <Button
              type="button"
              variant="secondary"
              fullWidth
              className="sm:flex-1"
              disabled={saving}
              onClick={async () => {
                if (!token) return;
                setSaving(true);
                try {
                  await createProduct(
                    {
                      name: name.trim() + " (копия)",
                      slug: (slug.trim() || name) + "-copy-" + Date.now().toString(36),
                      category: categoryId,
                      shortDescription,
                      description,
                      composition,
                      fixedPrice: fixedPrice.trim() ? Number(fixedPrice) : undefined,
                      discountPercent: Number(discountPercent) || 0,
                      isActive: false,
                      inStock: !outOfStock,
                      sortOrder: Number(sortOrder) || 0,
                      images,
                      variants: variants
                        .filter((v) => v.price !== "")
                        .map((v) => ({
                          unit: v.unit,
                          price: Number(v.price) || 0,
                          inStock: v.inStock,
                          ...(v.volume ? { volume: Number(v.volume) } : {}),
                          ...(v.weight ? { weight: Number(v.weight) } : {}),
                        })),
                    } as Partial<ApiProduct>,
                    token
                  );
                  alert("Создан черновик-копия (скрыт на сайте). Откройте список товаров.");
                  router.push("/admin/products");
                } catch (err) {
                  alert(err instanceof Error ? err.message : "Ошибка");
                } finally {
                  setSaving(false);
                }
              }}
            >
              Дублировать как черновик
            </Button>
            {slug && (
              <a
                href={`/products/${categorySlug}/${slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full sm:flex-1"
              >
                <Button type="button" variant="outline" fullWidth>
                  Открыть на сайте
                </Button>
              </a>
            )}
          </div>
        )}
      </form>
    </main>
  );
}
