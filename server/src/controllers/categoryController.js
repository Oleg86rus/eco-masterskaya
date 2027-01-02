const Category = require("../models/Category");
const mongoose = require("mongoose");
const { asQueryString, pick, isStaff } = require("../lib/query");
const { sendError } = require("../lib/http");

const FIELDS = ["slug", "name", "description", "sortOrder", "isActive"];

async function list(req, res) {
  try {
    const filter = asQueryString(req.query.all, 4) === "1" && req.user?.role === "admin" ? {} : { isActive: true };
    const items = await Category.find(filter).sort({ sortOrder: 1, name: 1 });
    res.json(items);
  } catch (e) {
    sendError(res, e, "Не удалось загрузить категории");
  }
}

async function getOne(req, res) {
  try {
    const id = asQueryString(req.params.id, 80);
    if (!id) return res.status(404).json({ message: "Категория не найдена" });
    const filter =
      mongoose.Types.ObjectId.isValid(id) && String(new mongoose.Types.ObjectId(id)) === id
        ? { $or: [{ _id: id }, { slug: id }] }
        : { slug: id };
    const item = await Category.findOne(filter);
    if (!item || (item.isActive === false && !isStaff(req.user))) {
      return res.status(404).json({ message: "Категория не найдена" });
    }
    res.json(item);
  } catch (e) {
    sendError(res, e, "Не удалось загрузить категорию");
  }
}

async function create(req, res) {
  try {
    const item = await Category.create(pick(req.body, FIELDS));
    res.status(201).json(item);
  } catch (e) {
    sendError(res, e, "Не удалось создать категорию", 400);
  }
}

async function update(req, res) {
  try {
    const item = await Category.findByIdAndUpdate(req.params.id, pick(req.body, FIELDS), {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ message: "Категория не найдена" });
    res.json(item);
  } catch (e) {
    sendError(res, e, "Не удалось обновить категорию", 400);
  }
}

async function remove(req, res) {
  try {
    const item = await Category.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Категория не найдена" });
    res.json({ message: "Удалено", id: item._id });
  } catch (e) {
    sendError(res, e, "Не удалось удалить категорию");
  }
}

module.exports = { list, getOne, create, update, remove };
