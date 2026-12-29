const mongoose = require("mongoose");
const Product = require("../models/Product");
const { readDiscount } = require("../lib/discount");

function withDiscount(body) {
  const next = { ...body };
  const discount = readDiscount(next);
  if (discount !== undefined) next.discountPercent = discount;
  return next;
}

function idOrSlugFilter(id) {
  if (mongoose.Types.ObjectId.isValid(id) && String(new mongoose.Types.ObjectId(id)) === id) {
    return { $or: [{ _id: id }, { slug: id }] };
  }
  return { slug: id };
}

async function list(req, res) {
  try {
    const filter = {};
  if (req.query.q) {
    const q = String(req.query.q).trim();
    if (q) filter.$or = [
      { name: new RegExp(q, "i") },
      { shortDescription: new RegExp(q, "i") },
      { description: new RegExp(q, "i") },
    ];
  }
    if (req.query.category) {
      if (mongoose.Types.ObjectId.isValid(req.query.category)) {
        filter.category = req.query.category;
      } else {
        // allow category slug via populate lookup — resolve category first
        const Category = require("../models/Category");
        const cat = await Category.findOne({ slug: req.query.category });
        if (cat) filter.category = cat._id;
        else filter.category = null; // no results
      }
    }
    if (req.query.slug) filter.slug = req.query.slug;
    if (!(req.query.all === "1" && req.user?.role === "admin")) {
      filter.isActive = true;
    }
    const items = await Product.find(filter)
      .populate("category", "name slug")
      .sort({ sortOrder: 1, name: 1 });
    res.json(items);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

async function getOne(req, res) {
  try {
    const item = await Product.findOne(idOrSlugFilter(req.params.id)).populate(
      "category",
      "name slug"
    );
    if (!item) return res.status(404).json({ message: "Товар не найден" });
    res.json(item);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

async function create(req, res) {
  try {
    const item = await Product.create(withDiscount(req.body));
    const populated = await item.populate("category", "name slug");
    res.status(201).json(populated);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function update(req, res) {
  try {
    const item = await Product.findByIdAndUpdate(req.params.id, withDiscount(req.body), {
      new: true,
      runValidators: true,
    }).populate("category", "name slug");
    if (!item) return res.status(404).json({ message: "Товар не найден" });
    res.json(item);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function remove(req, res) {
  try {
    const item = await Product.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Товар не найден" });
    res.json({ message: "Удалено", id: item._id });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

async function addVariant(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Товар не найден" });
    product.variants.push(req.body);
    await product.save();
    res.status(201).json(product);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function updateVariant(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Товар не найден" });
    const variant = product.variants.id(req.params.variantId);
    if (!variant) return res.status(404).json({ message: "Вариант не найден" });
    Object.assign(variant, req.body);
    await product.save();
    res.json(product);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function removeVariant(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Товар не найден" });
    const variant = product.variants.id(req.params.variantId);
    if (!variant) return res.status(404).json({ message: "Вариант не найден" });
    variant.deleteOne();
    await product.save();
    res.json(product);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

module.exports = {
  list,
  getOne,
  create,
  update,
  remove,
  addVariant,
  updateVariant,
  removeVariant,
};
