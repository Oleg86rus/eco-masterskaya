"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/model/auth-context";
import { api, ApiError } from "@/shared/api/client";
import { createOrder, fetchOrders, updateOrderItems, ApiOrder, CreateOrderPayload } from "@/shared/api/orders";
import { formatPrice } from "@/shared/lib/utils";
import { applyDiscount, applyServiceDiscount } from "@/shared/lib/discount";
import { FieldError, fieldClass } from "@/shared/ui/FormField";
import { firstError, validateName, validateNonNegative, validatePercent, validatePhone, validateRequired } from "@/shared/lib/field-validation";

type Customer = { _id: string; name: string; phone: string; city?: string; notes?: string; discount?: number };
type Material = {
  _id: string;
  name: string;
  costPerKg: number;
  extraPerKg: number;
  yield: number;
  markup: number;
  stockKg: number;
  pressTime?: number;
};
type TareRow = { volume: number; cost: number };
type CostSettings = {
  logisticsPerKg: number;
  packaging: number;
  electricity: number;
  tax: number;
  bankCommission: number;
  promo: number;
  volumes: number[];
  tare: TareRow[];
};
type CalcResult = {
  oilFromKg: number;
  costPerMl: number;
  cost: number;
  markup: number;
  withMarkup: number;
  packaging: number;
  tare: number;
  beforeFees: number;
  promo: number;
  afterPromo: number;
  tax: number;
  afterTax: number;
  bankCommission: number;
  afterBank: number;
  final: number;
  oilLiters: number;
};

const DEFAULT_VOLUMES = [10, 30, 50, 100, 200, 250, 330, 500];

function phoneKey(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("8")) return `7${digits.slice(1)}`;
  if (digits.length === 10) return `7${digits}`;
  return digits;
}

type CatalogProduct = {
  _id: string;
  name: string;
  variants: { _id: string; volume: number; unit: string; price: number }[];
  fixedPrice?: number;
  discountPercent?: number;
};
type CatalogService = { _id: string; name: string; price: number; discountPercent?: number };
type CatalogOption = {
  key: string;
  label: string;
  price: number;
  type: "product" | "service";
  refId: string;
  variantId?: string;
  name: string;
  variantLabel: string;
};
type OrderLine = {
  key: string;
  qty: number;
  name?: string;
  variantLabel?: string;
  price?: number;
  type?: "product" | "service";
  product?: string;
  service?: string;
  variantId?: string;
};
type OrderItemPayload = CreateOrderPayload["items"][number];

const TABS = ["orders", "customers", "warehouse"] as const;

export default function CrmPage() {
  const { token, isAdmin, loading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<(typeof TABS)[number]>("orders");
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [services, setServices] = useState<CatalogService[]>([]);
  const [error, setError] = useState("");
  const [orderErrors, setOrderErrors] = useState<{ name?: string; phone?: string; items?: string }>({});
  const [customerErrors, setCustomerErrors] = useState<{ name?: string; phone?: string }>({});
  const [materialError, setMaterialError] = useState("");
  const [materialFieldErrors, setMaterialFieldErrors] = useState<{ pressTime?: string }>({});
  const [settingsErrors, setSettingsErrors] = useState<{ logistics?: string; packaging?: string; electricity?: string; tax?: string; bank?: string; promo?: string; volume?: string }>({});
  const [customerDiscountError, setCustomerDiscountError] = useState("");
  const [calcError, setCalcError] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [source, setSource] = useState("Telegram");
  const [lines, setLines] = useState<OrderLine[]>([{ key: "", qty: 1 }]);
  const [query, setQuery] = useState("");
  const [openSearch, setOpenSearch] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [matName, setMatName] = useState("");
  const [matCost, setMatCost] = useState("");
  const [matExtra, setMatExtra] = useState("10");
  const [matYield, setMatYield] = useState("20");
  const [matStock, setMatStock] = useState("");
  const [matMarkup, setMatMarkup] = useState("3");
  const [matPressTime, setMatPressTime] = useState("2");
  const [editingMat, setEditingMat] = useState<string | null>(null);
  const [setLogistics, setSetLogistics] = useState("45");
  const [setPack, setSetPack] = useState("25");
  const [setElectricity, setSetElectricity] = useState("9.06");
  const [setTax, setSetTax] = useState("6");
  const [setBank, setSetBank] = useState("2.5");
  const [setPromo, setSetPromo] = useState("15");
  const [volumes, setVolumes] = useState<number[]>(DEFAULT_VOLUMES);
  const [tareCosts, setTareCosts] = useState<Record<number, string>>(
    Object.fromEntries(DEFAULT_VOLUMES.map((volume) => [volume, "0"]))
  );
  const [newVolume, setNewVolume] = useState("");
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custCity, setCustCity] = useState("");
  const [custNotes, setCustNotes] = useState("");
  const [custDiscount, setCustDiscount] = useState("0");
  const [editingCust, setEditingCust] = useState<string | null>(null);
  const [calcId, setCalcId] = useState("");
  const [calcMl, setCalcMl] = useState(100);
  const [calc, setCalc] = useState<CalcResult | null>(null);

  useEffect(() => {
    if (!loading && !isAdmin) router.replace("/login");
  }, [loading, isAdmin, router]);

  const applySettings = (settings: CostSettings) => {
    const nextVolumes = settings.volumes?.length ? settings.volumes : DEFAULT_VOLUMES;
    setSetLogistics(String(settings.logisticsPerKg ?? 45));
    setSetPack(String(settings.packaging ?? 25));
    setSetElectricity(String(settings.electricity ?? 9.06));
    setSetTax(String(settings.tax ?? 6));
    setSetBank(String(settings.bankCommission ?? 2.5));
    setSetPromo(String(settings.promo ?? 15));
    setVolumes(nextVolumes);
    setTareCosts(Object.fromEntries(nextVolumes.map((volume) => {
      const row = settings.tare?.find((item) => item.volume === volume);
      return [volume, String(row?.cost ?? 0)];
    })));
    setCalcMl((current) => (nextVolumes.includes(current) ? current : nextVolumes.includes(100) ? 100 : nextVolumes[0]));
  };

  const load = async () => {
    if (!token) return;
    const [o, c, m, cat, settings] = await Promise.all([
      fetchOrders(token),
      api<Customer[]>("/crm/customers", { token }),
      api<Material[]>("/crm/materials", { token }),
      api<{ products: CatalogProduct[]; services: CatalogService[] }>("/crm/catalog", { token }),
      api<CostSettings>("/crm/cost-settings", { token }),
    ]);
    setOrders(o);
    setCustomers(c);
    setMaterials(m);
    setProducts(cat.products);
    setServices(cat.services);
    applySettings(settings);
  };

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    (async () => {
      try {
        const [o, c, m, cat, settings] = await Promise.all([
          fetchOrders(token),
          api<Customer[]>("/crm/customers", { token }),
          api<Material[]>("/crm/materials", { token }),
          api<{ products: CatalogProduct[]; services: CatalogService[] }>("/crm/catalog", { token }),
          api<CostSettings>("/crm/cost-settings", { token }),
        ]);
        if (!cancelled) {
          setOrders(o);
          setCustomers(c);
          setMaterials(m);
          setProducts(cat.products);
          setServices(cat.services);
          applySettings(settings);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof ApiError ? e.message : "Ошибка загрузки");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const options = useMemo<CatalogOption[]>(() => {
    const productOpts: CatalogOption[] = products.flatMap((p) =>
      p.variants?.length
        ? p.variants.map((v) => ({
            key: `p:${p._id}:${v._id}`,
            label: `${p.name} · ${v.volume} ${v.unit}`,
            price: applyDiscount(v.price, p.discountPercent).current,
            type: "product" as const,
            refId: p._id,
            variantId: v._id,
            name: p.name,
            variantLabel: `${v.volume} ${v.unit}`,
          }))
        : [{
            key: `p:${p._id}`,
            label: p.name,
            price: applyDiscount(p.fixedPrice || 0, p.discountPercent).current,
            type: "product" as const,
            refId: p._id,
            name: p.name,
            variantLabel: "",
          }]
    );
    const serviceOpts: CatalogOption[] = services.map((s) => ({
      key: `s:${s._id}`,
      label: `Услуга · ${s.name}`,
      price: applyServiceDiscount(s).current,
      type: "service" as const,
      refId: s._id,
      name: s.name,
      variantLabel: "",
    }));
    return [...productOpts, ...serviceOpts];
  }, [products, services]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 1) return options.slice(0, 8);
    return options.filter((o) => o.label.toLowerCase().includes(q)).slice(0, 8);
  }, [options, query]);

  const total = lines.reduce((sum, line) => {
    const opt = options.find((o) => o.key === line.key);
    const price = opt ? opt.price : line.price || 0;
    return sum + price * line.qty;
  }, 0);
  const matchedCustomer = customers.find((c) => phoneKey(c.phone) === phoneKey(phone));
  const orderDiscountPercent = Math.min(100, Math.max(0, Number(matchedCustomer?.discount) || 0));
  const orderDiscountAmount = Math.round(total * (orderDiscountPercent / 100));
  const orderPayable = Math.max(0, total - orderDiscountAmount);

  const submitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const nextOrderErrors = {
      name: validateName(name, "Укажите ФИО") ?? undefined,
      phone: validatePhone(phone) ?? undefined,
    };
    const items = lines
      .map((line): OrderItemPayload | null => {
        const opt = options.find((o) => o.key === line.key);
        if (opt) {
          return {
            type: opt.type,
            product: opt.type === "product" ? opt.refId : undefined,
            service: opt.type === "service" ? opt.refId : undefined,
            variantId: opt.variantId,
            name: opt.name,
            variantLabel: opt.variantLabel,
            price: opt.price,
            quantity: line.qty,
          };
        }
        if (line.name) {
          return {
            type: line.type || "product",
            product: line.product,
            service: line.service,
            variantId: line.variantId,
            name: line.name,
            variantLabel: line.variantLabel || "",
            price: line.price || 0,
            quantity: line.qty,
          };
        }
        return null;
      })
      .filter((item): item is OrderItemPayload => item !== null);
    const orderFieldErrors = {
      ...nextOrderErrors,
      items: items.length === 0 ? "Выберите хотя бы одну позицию" : undefined,
    };
    setOrderErrors(orderFieldErrors);
    if (firstError(orderFieldErrors)) return;
    try {
      if (editingId) {
        await updateOrderItems(editingId, {
          items,
          customerName: name.trim(),
          customerPhone: phone.trim(),
          source,
        }, token!);
      } else {
        await createOrder({ customerName: name.trim(), customerPhone: phone.trim(), source, items }, token);
      }
      setName("");
      setPhone("");
      setLines([{ key: "", qty: 1 }]);
      setEditingId(null);
      setQuery("");
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Не удалось сохранить");
    }
  };

  const saveMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const nameError = validateRequired(matName, "Укажите название сырья");
    const nextMaterialErrors = {
      pressTime: validateNonNegative(matPressTime, "Время отжима") ?? undefined,
    };
    setMaterialError(nameError ?? "");
    setMaterialFieldErrors(nextMaterialErrors);
    if (nameError || firstError(nextMaterialErrors)) return;
    try {
      await api("/crm/materials", {
        method: "POST",
        token,
        body: {
          id: editingMat || undefined,
          name: matName.trim(),
          costPerKg: Number(matCost) || 0,
          extraPerKg: Number(matExtra) || 0,
          yield: (Number(matYield) || 0) / 100,
          stockKg: Number(matStock) || 0,
          markup: Number(matMarkup) || 1,
          pressTime: Number(matPressTime) || 0,
        },
      });
      setMatName("");
      setMatCost("");
      setMatStock("");
      setMatPressTime("2");
      setEditingMat(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Не удалось сохранить сырьё");
    }
  };

  const fillCustomer = (c: Customer) => {
    setEditingCust(c._id);
    setCustName(c.name);
    setCustPhone(c.phone);
    setCustCity(c.city || "");
    setCustNotes(c.notes || "");
    setCustDiscount(String(c.discount ?? 0));
    setCustomerDiscountError("");
  };

  const deleteMaterial = async (m: Material) => {
    if (!token || !confirm(`Удалить сырьё «${m.name}»?`)) return;
    try {
      await api(`/crm/materials/${m._id}`, { method: "DELETE", token });
      if (editingMat === m._id) {
        setEditingMat(null);
        setMatName("");
        setMatCost("");
        setMatStock("");
      }
      if (calcId === m._id) {
        setCalcId("");
        setCalc(null);
      }
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Не удалось удалить сырьё");
    }
  };

  const fillMaterial = (m: Material) => {
    setEditingMat(m._id);
    setCalcId(m._id);
    setMatName(m.name);
    setMatCost(String(m.costPerKg ?? ""));
    setMatExtra(String(m.extraPerKg ?? 10));
    setMatYield(String(Math.round((m.yield || 0) * 100)));
    setMatStock(String(m.stockKg ?? ""));
    setMatMarkup(String(m.markup ?? 3));
    setMatPressTime(String(m.pressTime ?? 2));
    setMaterialFieldErrors({});
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const nextSettingsErrors = {
      logistics: validateNonNegative(setLogistics, "Логистика") ?? undefined,
      packaging: validateNonNegative(setPack, "Упаковка") ?? undefined,
      electricity: validateNonNegative(setElectricity, "Электроэнергия") ?? undefined,
      tax: validatePercent(setTax, "Налог") ?? undefined,
      bank: validatePercent(setBank, "Комиссия банка") ?? undefined,
      promo: validatePercent(setPromo, "Акция") ?? undefined,
    };
    setSettingsErrors(nextSettingsErrors);
    if (firstError(nextSettingsErrors)) return;
    if (!volumes.length) {
      setSettingsErrors({ volume: "Добавьте хотя бы один объём" });
      return;
    }
    try {
      const saved = await api<CostSettings>("/crm/cost-settings", {
        method: "POST",
        token,
        body: {
          logisticsPerKg: Number(setLogistics) || 0,
          packaging: Number(setPack) || 0,
          electricity: Number(setElectricity) || 0,
          tax: Number(setTax) || 0,
          bankCommission: Number(setBank) || 0,
          promo: Number(setPromo) || 0,
          volumes,
          tare: volumes.map((volume) => ({ volume, cost: Number(tareCosts[volume]) || 0 })),
        },
      });
      applySettings(saved);
      setError("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Не удалось сохранить общие параметры");
    }
  };

  const addVolume = () => {
    const volume = Number(newVolume);
    if (!Number.isFinite(volume) || volume <= 0) {
      setSettingsErrors((prev) => ({ ...prev, volume: "Укажите объём больше 0 мл" }));
      return;
    }
    if (volumes.includes(volume)) {
      setSettingsErrors((prev) => ({ ...prev, volume: "Такой объём уже есть в списке" }));
      return;
    }
    const nextVolumes = [...volumes, volume].sort((a, b) => a - b);
    setVolumes(nextVolumes);
    setTareCosts((prev) => ({ ...prev, [volume]: prev[volume] ?? "0" }));
    setNewVolume("");
    setSettingsErrors((prev) => ({ ...prev, volume: undefined }));
  };

  const removeVolume = (volume: number) => {
    if (volumes.length <= 1) {
      setSettingsErrors((prev) => ({ ...prev, volume: "Нужен хотя бы один объём" }));
      return;
    }
    const nextVolumes = volumes.filter((item) => item !== volume);
    setVolumes(nextVolumes);
    setCalcMl((current) => (current === volume ? nextVolumes[0] : current));
  };

  const saveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const nextCustomerErrors = {
      name: validateName(custName, "Укажите ФИО") ?? undefined,
      phone: validatePhone(custPhone) ?? undefined,
    };
    const discountError = validatePercent(custDiscount, "Скидка") ?? "";
    setCustomerErrors(nextCustomerErrors);
    setCustomerDiscountError(discountError);
    if (firstError(nextCustomerErrors) || discountError) return;
    try {
      await api("/crm/customers", {
        method: "POST",
        token,
        body: {
          id: editingCust || undefined,
          name: custName.trim(),
          phone: custPhone.trim(),
          city: custCity,
          notes: custNotes,
          discount: Number(custDiscount) || 0,
        },
      });
      setEditingCust(null);
      setCustName("");
      setCustPhone("");
      setCustCity("");
      setCustNotes("");
      setCustDiscount("0");
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Не удалось сохранить клиента");
    }
  };

  const runCalc = async () => {
    if (!token || !calcId) return;
    try {
      const data = await api<CalcResult>(`/crm/materials/${calcId}/calc?ml=${calcMl}`, { token });
      setCalc(data);
      setCalcError("");
    } catch (err) {
      setCalc(null);
      setCalcError(err instanceof ApiError ? err.message : "Не удалось посчитать");
    }
  };

  if (loading || !isAdmin) return null;

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">CRM</h1>
        <Link href="/admin" className="text-sm text-primary">К заказам сайта</Link>
      </div>
      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

      <div className="flex gap-2 mb-6">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-[10px] text-sm ${tab === t ? "bg-primary text-white" : "bg-white border border-border"}`}
          >
            {t === "orders" ? "Заявки" : t === "customers" ? "Клиенты" : "Склад и расчёт"}
          </button>
        ))}
      </div>

      {tab === "orders" && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
          <form onSubmit={submitOrder} noValidate className="bg-white border border-border rounded-[16px] p-4 space-y-3 min-w-0">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">{editingId ? "Редактирование заявки" : "Новая заявка"}</h2>
              {editingId && (
                <button type="button" className="text-xs text-text-secondary hover:underline" onClick={() => { setEditingId(null); setName(""); setPhone(""); setLines([{ key: "", qty: 1 }]); }}>
                  Отмена
                </button>
              )}
            </div>
            <div>
              <input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setOrderErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="ФИО"
                aria-invalid={Boolean(orderErrors.name)}
                aria-describedby={orderErrors.name ? "crm-order-name-error" : undefined}
                className={fieldClass(orderErrors.name, "w-full max-w-full h-11 px-3 rounded-[10px] bg-white")}
                required
              />
              <FieldError id="crm-order-name-error" message={orderErrors.name} />
            </div>
            <div>
              <input
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setOrderErrors((prev) => ({ ...prev, phone: undefined }));
                }}
                placeholder="+7 900 000-00-00"
                aria-invalid={Boolean(orderErrors.phone)}
                aria-describedby={orderErrors.phone ? "crm-order-phone-error" : undefined}
                className={fieldClass(orderErrors.phone, "w-full max-w-full h-11 px-3 rounded-[10px] bg-white")}
                required
              />
              <FieldError id="crm-order-phone-error" message={orderErrors.phone} />
            </div>
            <select value={source} onChange={(e) => setSource(e.target.value)} className="w-full max-w-full h-11 px-3 rounded-[10px] border border-border">
              {["Сайт", "Telegram", "MAX", "VK", "Телефон", "Повторный заказ"].map((s) => <option key={s}>{s}</option>)}
            </select>

            <div className="relative">
              <input
                value={query}
                onChange={(e) => { setQuery(e.target.value); setOpenSearch(true); setOrderErrors((prev) => ({ ...prev, items: undefined })); }}
                onFocus={() => setOpenSearch(true)}
                placeholder="Найти товар или услугу"
                className="w-full max-w-full h-11 px-3 rounded-[10px] border border-border"
              />
              {openSearch && matches.length > 0 && (
                <ul className="absolute z-20 left-0 right-0 mt-1 max-h-56 overflow-auto bg-white border border-border rounded-[12px] shadow-lg">
                  {matches.map((o) => (
                    <li key={o.key}>
                      <button
                        type="button"
                        className="w-full text-left px-3 py-2 text-sm hover:bg-cream break-words"
                        onClick={() => {
                          setLines((ls) => {
                            const empty = ls.findIndex((l) => !l.key);
                            if (empty >= 0) return ls.map((l, i) => (i === empty ? { key: o.key, qty: 1 } : l));
                            return [...ls, { key: o.key, qty: 1 }];
                          });
                          setQuery("");
                          setOpenSearch(false);
                        }}
                      >
                        {o.label} — {formatPrice(o.price)}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {lines.filter((l) => l.key).map((line) => {
              const opt = options.find((o) => o.key === line.key);
              return (
                <div key={line.key} className="rounded-[12px] border border-border p-3 min-w-0">
                  <div className="text-sm font-medium break-words">{opt?.label || line.name || "Позиция"}{line.variantLabel && !opt ? ` · ${line.variantLabel}` : ""}</div>
                  <div className="mt-2 flex items-center gap-2">
                    <label className="text-xs text-text-secondary shrink-0">Кол-во</label>
                    <input
                      type="number"
                      min={1}
                      value={line.qty}
                      onChange={(e) => setLines((ls) => ls.map((x) => (x.key === line.key ? { ...x, qty: Math.max(1, Number(e.target.value) || 1) } : x)))}
                      className="w-20 h-10 px-2 rounded-[10px] border border-border"
                    />
                    <span className="text-sm text-primary ml-auto">{opt ? formatPrice(opt.price * line.qty) : line.price ? formatPrice(line.price * line.qty) : ""}</span>
                    <button type="button" onClick={() => setLines((ls) => ls.filter((x) => x.key !== line.key))} className="text-xs text-red-600 hover:underline">Удалить</button>
                  </div>
                </div>
              );
            })}
            <FieldError id="crm-order-items-error" message={orderErrors.items} />
            <div className="space-y-1">
              <div className="text-sm text-text-secondary">Сумма: {formatPrice(total)}</div>
              {orderDiscountPercent > 0 ? (
                <div className="text-sm text-text-secondary">
                  Скидка клиента {orderDiscountPercent}%: −{formatPrice(orderDiscountAmount)}
                </div>
              ) : (
                <div className="text-xs text-text-secondary">Скидка берётся из карточки клиента и применяется к заказу.</div>
              )}
              <div className="font-semibold">К оплате: {formatPrice(orderPayable)}</div>
            </div>
            <button className="w-full h-11 rounded-[10px] bg-primary text-white">{editingId ? "Сохранить изменения" : "Сохранить заявку"}</button>
          </form>

          <div className="space-y-3 min-w-0">
            {orders.map((o) => (
              <div key={o._id} className="bg-white border border-border rounded-[16px] p-4 min-w-0">
                <div className="flex justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold break-words">{o.customerName}</div>
                    <div className="text-sm text-text-secondary break-all">{o.customerPhone} · {o.orderNumber}</div>
                  </div>
                  <div className="text-right shrink-0">
                    {o.discountPercent ? (
                      <div className="text-xs text-text-secondary">скидка {o.discountPercent}%</div>
                    ) : null}
                    <div className="text-primary font-semibold">{formatPrice(o.total)}</div>
                  </div>
                </div>
                <ul className="mt-2 text-sm text-text-secondary">
                  {o.items.map((i) => (
                    <li key={i._id} className="break-words">{i.name}{i.variantLabel ? ` · ${i.variantLabel}` : ""} × {i.quantity}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="mt-3 text-sm text-primary hover:underline"
                  onClick={() => {
                    setEditingId(o._id);
                    setName(o.customerName);
                    setPhone(o.customerPhone);
                    setSource((o as ApiOrder & { source?: string }).source || "Сайт");
                    const mapped = o.items.map((i) => {
                      const productId = typeof i.product === "object" && i.product ? (i.product as { _id: string })._id : i.product;
                      const serviceId = typeof i.service === "object" && i.service ? (i.service as { _id: string })._id : i.service;
                      const found = options.find((opt) =>
                        (productId && opt.refId === productId && (opt.variantLabel || "") === (i.variantLabel || "")) ||
                        (serviceId && opt.refId === serviceId) ||
                        (opt.name === i.name && (opt.variantLabel || "") === (i.variantLabel || ""))
                      );
                      return { key: found?.key || `keep:${i._id}`, qty: i.quantity, name: i.name, variantLabel: i.variantLabel, price: i.price, type: i.type, product: productId, service: serviceId, variantId: i.variantId };
                    });
                    setLines(mapped.length ? mapped : [{ key: "", qty: 1 }]);
                  }}
                >
                  Редактировать
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "customers" && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
          <form onSubmit={saveCustomer} noValidate className="bg-white border border-border rounded-[16px] p-4 space-y-3 min-w-0">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">{editingCust ? "Редактирование клиента" : "Новый клиент"}</h2>
              {editingCust && (
                <button type="button" className="text-xs text-text-secondary hover:underline" onClick={() => { setEditingCust(null); setCustName(""); setCustPhone(""); setCustCity(""); setCustNotes(""); setCustDiscount("0"); setCustomerDiscountError(""); }}>
                  Отмена
                </button>
              )}
            </div>
            <label className="block text-xs text-text-secondary">ФИО
              <input
                value={custName}
                onChange={(e) => {
                  setCustName(e.target.value);
                  setCustomerErrors((prev) => ({ ...prev, name: undefined }));
                }}
                aria-invalid={Boolean(customerErrors.name)}
                aria-describedby={customerErrors.name ? "crm-customer-name-error" : undefined}
                className={fieldClass(customerErrors.name, "mt-1 w-full h-11 px-3 rounded-[10px] bg-white")}
                required
              />
              <FieldError id="crm-customer-name-error" message={customerErrors.name} />
            </label>
            <label className="block text-xs text-text-secondary">Телефон
              <input
                value={custPhone}
                onChange={(e) => {
                  setCustPhone(e.target.value);
                  setCustomerErrors((prev) => ({ ...prev, phone: undefined }));
                }}
                aria-invalid={Boolean(customerErrors.phone)}
                aria-describedby={customerErrors.phone ? "crm-customer-phone-error" : undefined}
                className={fieldClass(customerErrors.phone, "mt-1 w-full h-11 px-3 rounded-[10px] bg-white")}
                required
              />
              <FieldError id="crm-customer-phone-error" message={customerErrors.phone} />
            </label>
            <label className="block text-xs text-text-secondary">Город
              <input value={custCity} onChange={(e) => setCustCity(e.target.value)} className="mt-1 w-full h-11 px-3 rounded-[10px] border border-border" />
            </label>
            <label className="block text-xs text-text-secondary">Заметка
              <textarea value={custNotes} onChange={(e) => setCustNotes(e.target.value)} className="mt-1 w-full min-h-[80px] px-3 py-2 rounded-[10px] border border-border" />
            </label>
            <label className="block text-xs text-text-secondary">Скидка, %
              <input
                value={custDiscount}
                onChange={(e) => {
                  setCustDiscount(e.target.value);
                  setCustomerDiscountError("");
                }}
                type="number"
                min={0}
                max={100}
                aria-invalid={Boolean(customerDiscountError)}
                aria-describedby={customerDiscountError ? "crm-customer-discount-error" : undefined}
                className={fieldClass(customerDiscountError, "mt-1 w-full h-11 px-3 rounded-[10px] bg-white")}
              />
              <FieldError id="crm-customer-discount-error" message={customerDiscountError} />
            </label>
            <button className="w-full h-11 rounded-[10px] bg-primary text-white">{editingCust ? "Сохранить изменения" : "Добавить клиента"}</button>
          </form>
          <div className="bg-white border border-border rounded-[16px] overflow-x-auto min-w-0">
            <table className="w-full text-sm min-w-[480px]">
              <thead className="text-left text-text-secondary">
                <tr><th className="p-3">ФИО</th><th>Телефон</th><th>Город</th><th>Скидка</th><th></th></tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c._id} className="border-t border-border">
                    <td className="p-3 font-medium">{c.name}</td>
                    <td>{c.phone}</td>
                    <td>{c.city || "—"}</td>
                    <td>{c.discount ? `${c.discount}%` : "—"}</td>
                    <td className="p-3 text-right">
                      <button type="button" className="text-primary hover:underline" onClick={() => fillCustomer(c)}>Редактировать</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "warehouse" && (
        <div className="space-y-6">
          <form onSubmit={saveSettings} noValidate className="bg-white border border-border rounded-[16px] p-4 space-y-4 min-w-0">
            <div>
              <h2 className="font-semibold">Общие параметры расчёта</h2>
              <p className="mt-1 text-xs text-text-secondary">Эти значения одинаковые для всех видов сырья. Стоимость тары задаётся отдельно для каждого объёма.</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <label className="block text-xs text-text-secondary">Логистика, ₽/кг
                <input
                  value={setLogistics}
                  onChange={(e) => {
                    setSetLogistics(e.target.value);
                    setSettingsErrors((prev) => ({ ...prev, logistics: undefined }));
                  }}
                  type="number"
                  min={0}
                  aria-invalid={Boolean(settingsErrors.logistics)}
                  aria-describedby={settingsErrors.logistics ? "crm-settings-logistics-error" : undefined}
                  className={fieldClass(settingsErrors.logistics, "mt-1 w-full h-11 px-3 rounded-[10px] bg-white")}
                />
                <FieldError id="crm-settings-logistics-error" message={settingsErrors.logistics} />
              </label>
              <label className="block text-xs text-text-secondary">Упаковка, ₽
                <input
                  value={setPack}
                  onChange={(e) => {
                    setSetPack(e.target.value);
                    setSettingsErrors((prev) => ({ ...prev, packaging: undefined }));
                  }}
                  type="number"
                  min={0}
                  aria-invalid={Boolean(settingsErrors.packaging)}
                  aria-describedby={settingsErrors.packaging ? "crm-settings-pack-error" : undefined}
                  className={fieldClass(settingsErrors.packaging, "mt-1 w-full h-11 px-3 rounded-[10px] bg-white")}
                />
                <FieldError id="crm-settings-pack-error" message={settingsErrors.packaging} />
              </label>
              <label className="block text-xs text-text-secondary">Электроэнергия, ₽/ч
                <input
                  value={setElectricity}
                  onChange={(e) => {
                    setSetElectricity(e.target.value);
                    setSettingsErrors((prev) => ({ ...prev, electricity: undefined }));
                  }}
                  type="number"
                  min={0}
                  step="0.01"
                  aria-invalid={Boolean(settingsErrors.electricity)}
                  aria-describedby={settingsErrors.electricity ? "crm-settings-electricity-error" : undefined}
                  className={fieldClass(settingsErrors.electricity, "mt-1 w-full h-11 px-3 rounded-[10px] bg-white")}
                />
                <FieldError id="crm-settings-electricity-error" message={settingsErrors.electricity} />
              </label>
              <label className="block text-xs text-text-secondary">Налог, %
                <input
                  value={setTax}
                  onChange={(e) => {
                    setSetTax(e.target.value);
                    setSettingsErrors((prev) => ({ ...prev, tax: undefined }));
                  }}
                  type="number"
                  min={0}
                  max={100}
                  aria-invalid={Boolean(settingsErrors.tax)}
                  aria-describedby={settingsErrors.tax ? "crm-settings-tax-error" : undefined}
                  className={fieldClass(settingsErrors.tax, "mt-1 w-full h-11 px-3 rounded-[10px] bg-white")}
                />
                <FieldError id="crm-settings-tax-error" message={settingsErrors.tax} />
              </label>
              <label className="block text-xs text-text-secondary">Комиссия банка, %
                <input
                  value={setBank}
                  onChange={(e) => {
                    setSetBank(e.target.value);
                    setSettingsErrors((prev) => ({ ...prev, bank: undefined }));
                  }}
                  type="number"
                  min={0}
                  max={100}
                  aria-invalid={Boolean(settingsErrors.bank)}
                  aria-describedby={settingsErrors.bank ? "crm-settings-bank-error" : undefined}
                  className={fieldClass(settingsErrors.bank, "mt-1 w-full h-11 px-3 rounded-[10px] bg-white")}
                />
                <FieldError id="crm-settings-bank-error" message={settingsErrors.bank} />
              </label>
              <label className="block text-xs text-text-secondary">Акция, % надбавки
                <input
                  value={setPromo}
                  onChange={(e) => {
                    setSetPromo(e.target.value);
                    setSettingsErrors((prev) => ({ ...prev, promo: undefined }));
                  }}
                  type="number"
                  min={0}
                  max={100}
                  aria-invalid={Boolean(settingsErrors.promo)}
                  aria-describedby={settingsErrors.promo ? "crm-settings-promo-error" : undefined}
                  className={fieldClass(settingsErrors.promo, "mt-1 w-full h-11 px-3 rounded-[10px] bg-white")}
                />
                <FieldError id="crm-settings-promo-error" message={settingsErrors.promo} />
              </label>
            </div>
            <div>
              <h3 className="text-sm font-medium">Тара по объёмам</h3>
              <div className="mt-2 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {volumes.map((volume) => (
                  <div key={volume} className="rounded-[12px] border border-border p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm font-medium">{volume} мл</div>
                      <button type="button" className="text-xs text-red-600 hover:underline" onClick={() => removeVolume(volume)}>Удалить</button>
                    </div>
                    <label className="mt-2 block text-xs text-text-secondary">Тара, ₽
                      <input
                        value={tareCosts[volume] ?? "0"}
                        onChange={(e) => setTareCosts((prev) => ({ ...prev, [volume]: e.target.value }))}
                        type="number"
                        min={0}
                        className="mt-1 w-full h-11 px-3 rounded-[10px] border border-border"
                      />
                    </label>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap items-end gap-2">
                <label className="block text-xs text-text-secondary">Новый объём, мл
                  <input
                    value={newVolume}
                    onChange={(e) => {
                      setNewVolume(e.target.value);
                      setSettingsErrors((prev) => ({ ...prev, volume: undefined }));
                    }}
                    type="number"
                    min={1}
                    aria-invalid={Boolean(settingsErrors.volume)}
                    aria-describedby={settingsErrors.volume ? "crm-settings-volume-error" : undefined}
                    className={fieldClass(settingsErrors.volume, "mt-1 w-36 h-11 px-3 rounded-[10px] bg-white")}
                  />
                </label>
                <button type="button" onClick={addVolume} className="h-11 px-4 rounded-[10px] border border-border bg-white">Добавить объём</button>
              </div>
              <FieldError id="crm-settings-volume-error" message={settingsErrors.volume} />
            </div>
            <button className="h-11 px-4 rounded-[10px] bg-primary text-white">Сохранить общие параметры</button>
          </form>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <form onSubmit={saveMaterial} noValidate className="bg-white border border-border rounded-[16px] p-4 space-y-3 min-w-0">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">{editingMat ? "Редактирование сырья" : "Новое сырьё"}</h2>
                {editingMat && (
                  <button type="button" className="text-xs text-text-secondary hover:underline" onClick={() => { setEditingMat(null); setMatName(""); }}>
                    Отмена
                  </button>
                )}
              </div>
              <label className="block text-xs text-text-secondary">Название
                <input
                  value={matName}
                  onChange={(e) => {
                    setMatName(e.target.value);
                    setMaterialError("");
                  }}
                  aria-invalid={Boolean(materialError)}
                  aria-describedby={materialError ? "crm-material-name-error" : undefined}
                  className={fieldClass(materialError, "mt-1 w-full h-11 px-3 rounded-[10px] bg-white")}
                  required
                />
                <FieldError id="crm-material-name-error" message={materialError} />
              </label>
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="block text-xs text-text-secondary">Цена сырья, ₽/кг
                  <input value={matCost} onChange={(e) => setMatCost(e.target.value)} type="number" className="mt-1 w-full h-11 px-3 rounded-[10px] border border-border" />
                </label>
                <label className="block text-xs text-text-secondary">Доп. расходы, ₽/кг
                  <input value={matExtra} onChange={(e) => setMatExtra(e.target.value)} type="number" className="mt-1 w-full h-11 px-3 rounded-[10px] border border-border" />
                </label>
                <label className="block text-xs text-text-secondary">Выход, %
                  <input value={matYield} onChange={(e) => setMatYield(e.target.value)} type="number" className="mt-1 w-full h-11 px-3 rounded-[10px] border border-border" />
                </label>
                <label className="block text-xs text-text-secondary">Остаток сырья, кг
                  <input value={matStock} onChange={(e) => setMatStock(e.target.value)} type="number" className="mt-1 w-full h-11 px-3 rounded-[10px] border border-border" />
                </label>
                <label className="block text-xs text-text-secondary">Наценка, коэфф.
                  <input value={matMarkup} onChange={(e) => setMatMarkup(e.target.value)} type="number" step="0.1" className="mt-1 w-full h-11 px-3 rounded-[10px] border border-border" />
                </label>
                <label className="block text-xs text-text-secondary">Время отжима, ч/кг
                  <input
                    value={matPressTime}
                    onChange={(e) => {
                      setMatPressTime(e.target.value);
                      setMaterialFieldErrors((prev) => ({ ...prev, pressTime: undefined }));
                    }}
                    type="number"
                    min={0}
                    step="0.01"
                    aria-invalid={Boolean(materialFieldErrors.pressTime)}
                    aria-describedby={materialFieldErrors.pressTime ? "crm-material-press-time-error" : undefined}
                    className={fieldClass(materialFieldErrors.pressTime, "mt-1 w-full h-11 px-3 rounded-[10px] bg-white")}
                  />
                  <FieldError id="crm-material-press-time-error" message={materialFieldErrors.pressTime} />
                </label>
              </div>
              <button className="h-11 px-4 rounded-[10px] bg-primary text-white">{editingMat ? "Сохранить изменения" : "Добавить сырьё"}</button>
              <div className="divide-y border-t border-border">
                {materials.map((m) => (
                  <div key={m._id} className="flex items-center gap-3 min-w-0">
                    <button type="button" onClick={() => fillMaterial(m)} className="flex-1 py-2 text-sm flex justify-between gap-3 min-w-0 text-left hover:bg-cream/50">
                      <span className="truncate">{m.name}</span>
                      <span className="text-text-secondary shrink-0">{m.costPerKg} ₽/кг · {Math.round((m.yield || 0) * 100)}% · {m.stockKg} кг</span>
                    </button>
                    <button type="button" onClick={() => deleteMaterial(m)} className="shrink-0 text-xs text-red-600 hover:underline">Удалить</button>
                  </div>
                ))}
              </div>
            </form>

            <div className="bg-white border border-border rounded-[16px] p-4 space-y-3 min-w-0">
              <h2 className="font-semibold">Расчёт себестоимости</h2>
              <p className="text-xs text-text-secondary leading-relaxed">
                Себестоимость масла с 1 кг сырья = цена сырья + логистика + доп. расходы + электроэнергия × время отжима.
                Себестоимость 1 мл = эта сумма / выход масла в мл. Выход с 1 кг = выход% × 10 мл.
                Стоимость объёма = (себестоимость объёма × наценка + упаковка + тара) × (1 + акция%) × (1 + налог%) × (1 + комиссия банка%).
                Наценка применяется только к маслу. Упаковка и тара прибавляются после неё.
                Акция, налог и комиссия банка повышают цену. Итог округляется вверх до 10 ₽.
                Скидка клиента в этот расчёт не входит: она заполняется в карточке клиента и применяется к заказу.
              </p>
              <label className="block text-xs text-text-secondary">Сырьё
                <select value={calcId} onChange={(e) => setCalcId(e.target.value)} className="mt-1 w-full max-w-full h-11 px-3 rounded-[10px] border border-border">
                  <option value="">Выберите</option>
                  {materials.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
                </select>
              </label>
              <label className="block text-xs text-text-secondary">Объём, мл
                <select value={calcMl} onChange={(e) => setCalcMl(Number(e.target.value) || 0)} className="mt-1 w-full max-w-full h-11 px-3 rounded-[10px] border border-border">
                  {volumes.map((volume) => <option key={volume} value={volume}>{volume} мл</option>)}
                </select>
              </label>
              <button type="button" onClick={runCalc} className="h-11 px-4 rounded-[10px] bg-primary text-white">Посчитать</button>
              {calcError && <p className="text-sm text-red-600">{calcError}</p>}
              {calc && (
                <div className="text-sm space-y-1 border-t border-border pt-3">
                  <div>Себестоимость масла с 1 кг: {formatPrice(calc.oilFromKg)}</div>
                  <div>Себестоимость 1 мл: {formatPrice(calc.costPerMl)}</div>
                  <div>Себестоимость объёма: {formatPrice(calc.cost)}</div>
                  <div>С наценкой {calc.markup}: {formatPrice(calc.withMarkup)}</div>
                  <div>Упаковка: {formatPrice(calc.packaging)}</div>
                  <div>Тара: {formatPrice(calc.tare)}</div>
                  <div>После наценки, упаковки и тары: {formatPrice(calc.beforeFees)}</div>
                  <div>С акцией {calc.promo}%: {formatPrice(calc.afterPromo)}</div>
                  <div>С налогом {calc.tax}%: {formatPrice(calc.afterTax)}</div>
                  <div>С комиссией банка {calc.bankCommission}%: {formatPrice(calc.afterBank)}</div>
                  <div>Цена без скидки клиента: <b>{formatPrice(calc.final)}</b></div>
                  <div>Масла из остатка: {calc.oilLiters} л</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
