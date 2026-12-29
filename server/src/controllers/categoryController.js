const Category = require("../models/Category");

async function list(req, res) {
  try {
    const filter = req.query.all === "1" && req.user?.role === "admin" ? {} : { isActive: true };
    const items = await Category.find(filter).sort({ sortOrder: 1, name: 1 });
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
    const item = await Category.findOne(filter);
    if (!item) return res.status(404).json({ message: "Категория не найдена" });
    res.json(item);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

async function create(req, res) {
  try {
    const item = await Category.create(req.body);
    res.status(201).json(item);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function update(req, res) {
  try {
    const item = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ message: "Категория не найдена" });
    res.json(item);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function remove(req, res) {
  try {
    const item = await Category.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Категория не найдена" });
    res.json({ message: "Удалено", id: item._id });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

module.exports = { list, getOne, create, update, remove };
