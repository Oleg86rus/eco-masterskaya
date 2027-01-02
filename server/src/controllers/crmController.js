const Customer = require("../models/Customer");
const Material = require("../models/Material");
const CostSettings = require("../models/CostSettings");
const Product = require("../models/Product");
const BanyaService = require("../models/BanyaService");
const { normalizePhone, isValidPhone, formatPhone } = require("../lib/phone");
const { asQueryString } = require("../lib/query");
const { sendError } = require("../lib/http");

const DEFAULT_VOLUMES = CostSettings.DEFAULT_VOLUMES || [10, 30, 50, 100, 200, 250, 330, 500];

async function upsertCustomer({ name, phone, city, notes, user, attachUser = false, overwriteExisting = false }) {
  if (!isValidPhone(phone)) {
    const err = new Error("Укажите телефон в формате +7 900 000-00-00");
    err.status = 400;
    throw err;
  }
  const phoneNorm = normalizePhone(phone);
  const pretty = formatPhone(phoneNorm);
  let customer = await Customer.findOne({ phoneNorm });
  if (!customer) {
    customer = await Customer.create({
      name: String(name || "").trim(),
      phone: pretty,
      phoneNorm,
      city: city || "",
      notes: notes || "",
      user: attachUser ? user : undefined,
    });
    return customer;
  }

  let changed = false;
  // Публичный заказ не должен переименовывать уже известного клиента.
  if (overwriteExisting && name && name.trim() && customer.name !== name.trim()) {
    customer.name = name.trim();
    customer.phone = pretty;
    changed = true;
  }
  if (overwriteExisting && city) {
    customer.city = city;
    changed = true;
  }
  if (attachUser && user && !customer.user) {
    customer.user = user;
    changed = true;
  }
  if (changed) await customer.save();
  return customer;
}

async function listCustomers(req, res) {
  const q = asQueryString(req.query.q, 80).toLowerCase();
  const all = await Customer.find().sort({ name: 1 });
  const list = q
    ? all.filter((c) => [c.name, c.phone, c.city].join(" ").toLowerCase().includes(q))
    : all;
  res.json(list);
}

async function saveCustomer(req, res) {
  try {
    const { id, name, phone, city, notes } = req.body;
    if (id) {
      const customer = await Customer.findById(id);
      if (!customer) return res.status(404).json({ message: "Клиент не найден" });
      if (name) customer.name = name.trim();
      if (phone && isValidPhone(phone)) {
        customer.phone = formatPhone(normalizePhone(phone));
        customer.phoneNorm = normalizePhone(phone);
      }
      if (city !== undefined) customer.city = city;
      if (notes !== undefined) customer.notes = notes;
      if (req.body.discount !== undefined) customer.discount = clampPercent(req.body.discount);
      await customer.save();
      return res.json(customer);
    }
    const customer = await upsertCustomer({
      name: req.body.name,
      phone: req.body.phone,
      city: req.body.city,
      notes: req.body.notes,
      overwriteExisting: true,
    });
    if (req.body.discount !== undefined) {
      customer.discount = clampPercent(req.body.discount);
      await customer.save();
    }
    res.json(customer);
  } catch (e) {
    sendError(res, e, "Не удалось сохранить клиента", e.status || 400);
  }
}

async function listMaterials(req, res) {
  const items = await Material.find().sort({ name: 1 });
  res.json(items);
}

async function saveMaterial(req, res) {
  try {
    const data = req.body;
    if (!data.name) return res.status(400).json({ message: "Укажите название сырья" });
    const generatedSlug = data.name
      .toLowerCase()
      .replace(/[^a-zа-я0-9]+/gi, "-")
      .replace(/^-|-$/g, "");
    const existing = data.id
      ? await Material.findById(data.id)
      : await Material.findOne({ slug: data.slug || generatedSlug });
    if (data.id && !existing) return res.status(404).json({ message: "Сырьё не найдено" });
    const slug = existing?.slug || data.slug || generatedSlug;
    const item = await Material.findOneAndUpdate(
      existing ? { _id: existing._id } : { slug },
      {
        name: data.name.trim(),
        slug,
        productSlug: data.productSlug !== undefined ? data.productSlug : existing?.productSlug || "",
        costPerKg: Number(data.costPerKg) || 0,
        extraPerKg: Number(data.extraPerKg) || 0,
        yield: Number(data.yield) || 0,
        markup: Number(data.markup) || 1,
        stockKg: Number(data.stockKg) || 0,
        pressTime: Math.max(0, Number(data.pressTime) || 0),
      },
      { upsert: true, new: true }
    );
    res.json(item);
  } catch (e) {
    sendError(res, e, "Не удалось сохранить сырьё", e.status || 400);
  }
}

async function deleteMaterial(req, res) {
  try {
    const item = await Material.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Сырьё не найдено" });
    res.json({ ok: true, id: item._id });
  } catch (e) {
    sendError(res, e, "Не удалось удалить сырьё", e.status || 400);
  }
}

function clampPercent(value) {
  const amount = Number(value) || 0;
  return Math.min(100, Math.max(0, amount));
}

function normalizeVolumes(volumes) {
  const unique = [...new Set((volumes || []).map((v) => Number(v)).filter((v) => Number.isFinite(v) && v > 0))];
  unique.sort((a, b) => a - b);
  return unique;
}

function tareCostFor(settings, ml) {
  const row = (settings.tare || []).find((item) => Number(item.volume) === Number(ml));
  return Math.max(0, Number(row?.cost) || 0);
}

function serializeSettings(doc) {
  const volumes = normalizeVolumes(doc.volumes?.length ? doc.volumes : DEFAULT_VOLUMES);
  const tareMap = new Map((doc.tare || []).map((item) => [Number(item.volume), Math.max(0, Number(item.cost) || 0)]));
  return {
    logisticsPerKg: Math.max(0, Number(doc.logisticsPerKg) || 0),
    packaging: Math.max(0, Number(doc.packaging) || 0),
    electricity: Math.max(0, Number(doc.electricity) || 0),
    tax: clampPercent(doc.tax),
    bankCommission: clampPercent(doc.bankCommission),
    promo: clampPercent(doc.promo),
    volumes,
    tare: volumes.map((volume) => ({ volume, cost: tareMap.get(volume) || 0 })),
  };
}

async function getOrCreateSettings() {
  let doc = await CostSettings.findOne({ key: "default" });
  if (!doc) {
    doc = await CostSettings.create({
      key: "default",
      logisticsPerKg: 45,
      packaging: 25,
      electricity: 9.06,
      tax: 6,
      bankCommission: 2.5,
      promo: 15,
      volumes: DEFAULT_VOLUMES,
      tare: DEFAULT_VOLUMES.map((volume) => ({ volume, cost: 0 })),
    });
  }
  const normalized = serializeSettings(doc);
  const sameVolumes =
    JSON.stringify(doc.volumes || []) === JSON.stringify(normalized.volumes) &&
    JSON.stringify((doc.tare || []).map((item) => ({ volume: Number(item.volume), cost: Number(item.cost) || 0 }))) ===
      JSON.stringify(normalized.tare);
  if (!sameVolumes) {
    doc.volumes = normalized.volumes;
    doc.tare = normalized.tare;
    await doc.save();
  }
  return doc;
}

function calcPrice(m, ml, settings) {
  const yieldFraction = Number(m.yield) || 0;
  const yieldMl = yieldFraction * 1000;
  if (yieldMl <= 0) {
    const err = new Error("Укажите выход масла больше 0%");
    err.status = 400;
    throw err;
  }

  const shared = serializeSettings(settings);
  if (!shared.volumes.includes(Number(ml))) {
    const err = new Error("Выберите объём из списка");
    err.status = 400;
    throw err;
  }

  const electricity = shared.electricity;
  const pressTime = Math.max(0, Number(m.pressTime) || 0);
  const oilFromKg =
    (Number(m.costPerKg) || 0) +
    shared.logisticsPerKg +
    (Number(m.extraPerKg) || 0) +
    electricity * pressTime;
  const costPerMl = oilFromKg / yieldMl;
  const volumeCost = costPerMl * ml;
  const markup = Number(m.markup) || 1;
  const withMarkup = volumeCost * markup;
  const packaging = shared.packaging;
  const tare = tareCostFor(shared, ml);
  const beforeFees = withMarkup + packaging + tare;
  const promo = shared.promo;
  const afterPromo = beforeFees * (1 + promo / 100);
  const tax = shared.tax;
  const afterTax = afterPromo * (1 + tax / 100);
  const bankCommission = shared.bankCommission;
  const afterBank = afterTax * (1 + bankCommission / 100);
  const final = Math.ceil(afterBank / 10) * 10;

  return {
    ml,
    yieldMl,
    oilFromKg: Math.round(oilFromKg),
    costPerMl: Math.round(costPerMl * 100) / 100,
    cost: Math.round(volumeCost),
    markup,
    withMarkup: Math.round(withMarkup),
    packaging: Math.round(packaging),
    tare: Math.round(tare),
    beforeFees: Math.round(beforeFees),
    promo,
    afterPromo: Math.round(afterPromo),
    tax,
    afterTax: Math.round(afterTax),
    bankCommission,
    afterBank: Math.round(afterBank),
    final,
    oilLiters: Math.round((Number(m.stockKg) || 0) * yieldFraction * 100) / 100,
  };
}

async function getCostSettings(req, res) {
  try {
    const doc = await getOrCreateSettings();
    res.json(serializeSettings(doc));
  } catch (e) {
    sendError(res, e, "Не удалось загрузить настройки", e.status || 400);
  }
}

async function saveCostSettings(req, res) {
  try {
    const data = req.body || {};
    const tax = clampPercent(data.tax);
    const bankCommission = clampPercent(data.bankCommission);
    const promo = clampPercent(data.promo);
    const volumes = normalizeVolumes(data.volumes);
    if (!volumes.length) {
      return res.status(400).json({ message: "Добавьте хотя бы один объём" });
    }
    const tareInput = Array.isArray(data.tare) ? data.tare : [];
    const tareMap = new Map(tareInput.map((item) => [Number(item.volume), Math.max(0, Number(item.cost) || 0)]));
    const doc = await getOrCreateSettings();
    doc.logisticsPerKg = Math.max(0, Number(data.logisticsPerKg) || 0);
    doc.packaging = Math.max(0, Number(data.packaging) || 0);
    doc.electricity = Math.max(0, Number(data.electricity) || 0);
    doc.tax = tax;
    doc.bankCommission = bankCommission;
    doc.promo = promo;
    doc.volumes = volumes;
    doc.tare = volumes.map((volume) => ({ volume, cost: tareMap.get(volume) || 0 }));
    await doc.save();
    res.json(serializeSettings(doc));
  } catch (e) {
    sendError(res, e, "Не удалось сохранить настройки", e.status || 400);
  }
}

async function calculate(req, res) {
  try {
    const m = await Material.findById(req.params.id);
    if (!m) return res.status(404).json({ message: "Сырьё не найдено" });
    const settings = await getOrCreateSettings();
    const ml = Number(asQueryString(req.query.ml, 8)) || 100;
    res.json(calcPrice(m, ml, settings));
  } catch (e) {
    sendError(res, e, "Не удалось рассчитать цену", e.status || 400);
  }
}

async function catalog(req, res) {
  const [products, services] = await Promise.all([
    Product.find({ isActive: true }).select("name slug variants fixedPrice discountPercent"),
    BanyaService.find({ isActive: true }).select("name slug price discountPercent"),
  ]);
  res.json({ products, services });
}

module.exports = {
  upsertCustomer,
  listCustomers,
  saveCustomer,
  listMaterials,
  saveMaterial,
  deleteMaterial,
  getCostSettings,
  saveCostSettings,
  calculate,
  catalog,
  calcPrice,
};
