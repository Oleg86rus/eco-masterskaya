const BanyaService = require("../models/BanyaService");
const mongoose = require("mongoose");
const { readDiscount, promoLabel } = require("../lib/discount");
const { asQueryString, pick, isStaff } = require("../lib/query");
const { sendError } = require("../lib/http");

const FIELDS = [
  "slug",
  "name",
  "duration",
  "price",
  "oldPrice",
  "promo",
  "discountPercent",
  "discount",
  "masterPrice",
  "description",
  "includes",
  "images",
  "isActive",
  "sortOrder",
];

function withDiscount(body) {
  const next = pick(body, FIELDS);
  if (next.masterPrice !== undefined) {
    next.masterPrice = Math.max(0, Number(next.masterPrice) || 0);
  }
  const discount = readDiscount(next);
  if (discount !== undefined) {
    next.discountPercent = discount;
    next.promo = promoLabel(discount, next.masterPrice);
    next.oldPrice = discount ? Number(next.price) || 0 : 0;
  }
  delete next.discount;
  if (Array.isArray(next.includes)) {
    next.includes = next.includes.map((item) => String(item || "").slice(0, 200)).filter(Boolean);
  }
  if (Array.isArray(next.images)) {
    next.images = next.images.map((url) => String(url || "").slice(0, 500)).filter(Boolean);
  }
  return next;
}

async function list(req, res) {
  try {
    const filter = asQueryString(req.query.all, 4) === "1" && req.user?.role === "admin" ? {} : { isActive: true };
    const items = await BanyaService.find(filter).sort({ sortOrder: 1, name: 1 });
    res.json(items);
  } catch (e) {
    sendError(res, e, "Не удалось загрузить услуги");
  }
}

async function getOne(req, res) {
  try {
    const id = asQueryString(req.params.id, 80);
    if (!id) return res.status(404).json({ message: "Услуга не найдена" });
    const filter =
      mongoose.Types.ObjectId.isValid(id) && String(new mongoose.Types.ObjectId(id)) === id
        ? { $or: [{ _id: id }, { slug: id }] }
        : { slug: id };
    const item = await BanyaService.findOne(filter);
    if (!item || (item.isActive === false && !isStaff(req.user))) {
      return res.status(404).json({ message: "Услуга не найдена" });
    }
    res.json(item);
  } catch (e) {
    sendError(res, e, "Не удалось загрузить услугу");
  }
}

async function create(req, res) {
  try {
    const item = await BanyaService.create(withDiscount(req.body));
    res.status(201).json(item);
  } catch (e) {
    sendError(res, e, "Не удалось создать услугу", 400);
  }
}

async function update(req, res) {
  try {
    const payload = withDiscount(req.body);
    if (payload.discountPercent) {
      const current = await BanyaService.findById(req.params.id);
      if (current) {
        if (!payload.price) payload.oldPrice = current.price;
        if (payload.masterPrice === undefined) {
          payload.promo = promoLabel(payload.discountPercent, current.masterPrice);
        }
      }
    }
    const item = await BanyaService.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ message: "Услуга не найдена" });
    res.json(item);
  } catch (e) {
    sendError(res, e, "Не удалось обновить услугу", 400);
  }
}

async function remove(req, res) {
  try {
    const item = await BanyaService.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Услуга не найдена" });
    res.json({ message: "Удалено", id: item._id });
  } catch (e) {
    sendError(res, e, "Не удалось удалить услугу");
  }
}

module.exports = { list, getOne, create, update, remove };
