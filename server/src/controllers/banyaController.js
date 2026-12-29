const BanyaService = require("../models/BanyaService");
const { readDiscount, promoLabel } = require("../lib/discount");

function withDiscount(body) {
  const next = { ...body };
  if (next.masterPrice !== undefined) {
    next.masterPrice = Math.max(0, Number(next.masterPrice) || 0);
  }
  const discount = readDiscount(next);
  if (discount !== undefined) {
    next.discountPercent = discount;
    next.promo = promoLabel(discount, next.masterPrice);
    next.oldPrice = discount ? Number(next.price) || 0 : 0;
  }
  return next;
}

async function list(req, res) {
  try {
    const filter = req.query.all === "1" && req.user?.role === "admin" ? {} : { isActive: true };
    const items = await BanyaService.find(filter).sort({ sortOrder: 1, name: 1 });
    res.json(items);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

async function getOne(req, res) {
  try {
    const mongoose = require("mongoose");
    const id = req.params.id;
    const filter =
      mongoose.Types.ObjectId.isValid(id) && String(new mongoose.Types.ObjectId(id)) === id
        ? { $or: [{ _id: id }, { slug: id }] }
        : { slug: id };
    const item = await BanyaService.findOne(filter);
    if (!item) return res.status(404).json({ message: "Услуга не найдена" });
    res.json(item);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

async function create(req, res) {
  try {
    const item = await BanyaService.create(withDiscount(req.body));
    res.status(201).json(item);
  } catch (e) {
    res.status(400).json({ message: e.message });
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
          payload.promo = require("../lib/discount").promoLabel(
            payload.discountPercent,
            current.masterPrice
          );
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
    res.status(400).json({ message: e.message });
  }
}

async function remove(req, res) {
  try {
    const item = await BanyaService.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Услуга не найдена" });
    res.json({ message: "Удалено", id: item._id });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

module.exports = { list, getOne, create, update, remove };
