const mongoose = require("mongoose");
const Product = require("../models/Product");
const { readDiscount } = require("../lib/discount");
const { asQueryString, escapeRegex, pick, isStaff } = require("../lib/query");
const { sendError } = require("../lib/http");

const PRODUCT_FIELDS = [
  "slug",
  "category",
  "name",
  "shortDescription",
  "description",
  "composition",
  "usage",
  "images",
  "fixedPrice",
  "variants",
  "discountPercent",
  "discount",
  "isActive",
  "inStock",
  "sortOrder",
];
const VARIANT_FIELDS = ["volume", "weight", "unit", "price", "sku", "stock", "inStock", "isActive"];

function variantId(value) {
  const id = typeof value === "string" ? value : value && typeof value.toString === "function" ? String(value) : "";
  if (mongoose.Types.ObjectId.isValid(id) && String(new mongoose.Types.ObjectId(id)) === id) return id;
  return "";
}

function pickVariant(variant) {
  const next = pick(variant, VARIANT_FIELDS);
  const id = variantId(variant && variant._id);
  if (id) next._id = id;
  return next;
}

function withDiscount(body) {
  const next = pick(body, PRODUCT_FIELDS);
  const discount = readDiscount(next);
  if (discount !== undefined) next.discountPercent = discount;
  delete next.discount;
  if (Array.isArray(next.variants)) {
    next.variants = next.variants.map((variant) => pickVariant(variant));
  }
  if (Array.isArray(next.images)) {
    next.images = next.images.map((url) => String(url || "").slice(0, 500)).filter(Boolean);
  }
  return next;
}

function idOrSlugFilter(id) {
  const value = asQueryString(id, 80);
  if (!value) return null;
  if (mongoose.Types.ObjectId.isValid(value) && String(new mongoose.Types.ObjectId(value)) === value) {
    return { $or: [{ _id: value }, { slug: value }] };
  }
  return { slug: value };
}

function canSeeHidden(req) {
  return isStaff(req.user);
}

async function list(req, res) {
  try {
    const filter = {};
    const q = asQueryString(req.query.q, 80);
    if (q) {
      const safe = escapeRegex(q);
      filter.$or = [
        { name: new RegExp(safe, "i") },
        { shortDescription: new RegExp(safe, "i") },
        { description: new RegExp(safe, "i") },
      ];
    }
    const category = asQueryString(req.query.category, 80);
    if (category) {
      if (mongoose.Types.ObjectId.isValid(category) && String(new mongoose.Types.ObjectId(category)) === category) {
        filter.category = category;
      } else {
        const Category = require("../models/Category");
        const cat = await Category.findOne({ slug: category });
        if (cat) filter.category = cat._id;
        else filter.category = null;
      }
    }
    const slug = asQueryString(req.query.slug, 80);
    if (slug) filter.slug = slug;
    if (!(asQueryString(req.query.all, 4) === "1" && req.user?.role === "admin")) {
      filter.isActive = true;
    }
    const items = await Product.find(filter)
      .populate("category", "name slug")
      .sort({ sortOrder: 1, name: 1 });
    res.json(items);
  } catch (e) {
    sendError(res, e, "Не удалось загрузить товары");
  }
}

async function getOne(req, res) {
  try {
    const filter = idOrSlugFilter(req.params.id);
    if (!filter) return res.status(404).json({ message: "Товар не найден" });
    const item = await Product.findOne(filter).populate("category", "name slug");
    if (!item || (item.isActive === false && !canSeeHidden(req))) {
      return res.status(404).json({ message: "Товар не найден" });
    }
    res.json(item);
  } catch (e) {
    sendError(res, e, "Не удалось загрузить товар");
  }
}

async function create(req, res) {
  try {
    const item = await Product.create(withDiscount(req.body));
    const populated = await item.populate("category", "name slug");
    res.status(201).json(populated);
  } catch (e) {
    sendError(res, e, "Не удалось создать товар", 400);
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
    sendError(res, e, "Не удалось обновить товар", 400);
  }
}

async function remove(req, res) {
  try {
    const item = await Product.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Товар не найден" });
    res.json({ message: "Удалено", id: item._id });
  } catch (e) {
    sendError(res, e, "Не удалось удалить товар");
  }
}

async function addVariant(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Товар не найден" });
    product.variants.push(pickVariant(req.body));
    await product.save();
    res.status(201).json(product);
  } catch (e) {
    sendError(res, e, "Не удалось добавить вариант", 400);
  }
}

async function updateVariant(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Товар не найден" });
    const variant = product.variants.id(req.params.variantId);
    if (!variant) return res.status(404).json({ message: "Вариант не найден" });
    Object.assign(variant, pick(req.body, VARIANT_FIELDS));
    await product.save();
    res.json(product);
  } catch (e) {
    sendError(res, e, "Не удалось обновить вариант", 400);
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
    sendError(res, e, "Не удалось удалить вариант");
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
  pickVariant,
};
