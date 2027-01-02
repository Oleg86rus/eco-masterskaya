const { notifyAll, formatOrderText } = require("../services/notify");
const Order = require("../models/Order");
const Product = require("../models/Product");
const BanyaService = require("../models/BanyaService");
const { isValidPhone, normalizePhone } = require("../lib/phone");
const { applyDiscount, applyServiceDiscount } = require("../lib/discount");
const { upsertCustomer } = require("./crmController");
const { asQueryString, isStaff } = require("../lib/query");
const { sanitizeOrder, clip, parseQuantity } = require("../lib/orderView");
const { sendError } = require("../lib/http");

const MAX_ITEMS = 40;

function fail(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  throw err;
}

function variantLabel(variant) {
  if (!variant) return "";
  if (variant.unit === "g" && variant.weight) return `${variant.weight} г`;
  if (variant.volume) return `${variant.volume} мл`;
  if (variant.weight) return `${variant.weight} г`;
  return "";
}

async function resolveItem(item) {
  const quantity = parseQuantity(item?.quantity);
  if (!quantity) fail("Количество должно быть целым числом от 1 до 99");

  if (item.type === "service" || item.service) {
    const service = await BanyaService.findById(item.service);
    if (!service || service.isActive === false) fail("Услуга недоступна");
    return {
      type: "service",
      service: service._id,
      name: service.name,
      variantLabel: "",
      price: applyServiceDiscount(service).current,
      quantity,
      status: "new",
    };
  }

  const product = await Product.findById(item.product);
  if (!product || product.isActive === false) fail("Товар недоступен");
  if (product.inStock === false) fail("Товар временно отсутствует");

  let price = 0;
  let label = "";
  let variantId;
  if (item.variantId) {
    const variant = product.variants.id(item.variantId);
    if (!variant) fail("Вариант товара не найден");
    if (variant.inStock === false || variant.isActive === false) fail("Этот объём временно отсутствует");
    price = applyDiscount(variant.price, product.discountPercent).current;
    label = variantLabel(variant);
    variantId = variant._id;
  } else if (product.fixedPrice) {
    price = applyDiscount(product.fixedPrice, product.discountPercent).current;
  } else {
    fail("Не выбран вариант товара");
  }

  return {
    type: "product",
    product: product._id,
    variantId,
    name: product.name,
    variantLabel: label,
    price,
    quantity,
    status: "new",
  };
}

function phonesMatch(left, right) {
  const a = normalizePhone(left);
  const b = normalizePhone(right);
  return Boolean(a && b && a === b);
}

function canUseCustomerDiscount(req, customer, orderPhone) {
  const discount = Math.min(100, Math.max(0, Number(customer.discount) || 0));
  if (!discount) return 0;
  if (isStaff(req.user)) return discount;
  if (!req.user) return 0;
  if (!phonesMatch(req.user.phone, orderPhone)) return 0;
  if (customer.user && String(customer.user) !== String(req.user._id)) return 0;
  return discount;
}

async function mapOrderItems(items) {
  if (!Array.isArray(items) || items.length === 0) fail("items[] обязателен");
  if (items.length > MAX_ITEMS) fail(`В заказе не больше ${MAX_ITEMS} позиций`);
  const mapped = [];
  for (const item of items) mapped.push(await resolveItem(item));
  return mapped;
}

async function create(req, res) {
  try {
    const customerName = clip(req.body.customerName, 80);
    const customerPhone = String(req.body.customerPhone || "").trim();
    const customerEmail = clip(req.body.customerEmail, 120);
    const comment = clip(req.body.comment, 1000);
    const source = clip(req.body.source, 40) || "Сайт";
    const due = clip(req.body.due, 40);
    const delivery = clip(req.body.delivery, 40) || "Самовывоз";

    if (!customerName || !customerPhone || !Array.isArray(req.body.items) || req.body.items.length === 0) {
      return res.status(400).json({
        message: "customerName, customerPhone и items[] обязательны",
      });
    }
    if (!isValidPhone(customerPhone)) {
      return res.status(400).json({ message: "Укажите телефон в формате +7 900 000-00-00" });
    }

    const mappedItems = await mapOrderItems(req.body.items);
    const attachUser = Boolean(req.user && phonesMatch(req.user.phone, customerPhone) && !isStaff(req.user));
    const customer = await upsertCustomer({
      name: customerName,
      phone: customerPhone,
      user: attachUser ? req.user._id : undefined,
      attachUser,
    });
    const discountPercent = canUseCustomerDiscount(req, customer, customerPhone);
    const total = mappedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const order = await Order.create({
      user: req.user?._id,
      customer: customer._id,
      customerName,
      customerPhone: customer.phone,
      customerEmail: customerEmail || req.user?.email || "",
      items: mappedItems,
      subtotal: total,
      discountPercent,
      total,
      comment,
      status: "new",
      crmStatus: "Новое обращение",
      source,
      due,
      delivery,
    });

    try {
      await notifyAll(formatOrderText(order));
    } catch (err) {
      console.error("[order] notify failed:", err.message);
    }

    res.status(201).json(sanitizeOrder(order, req.user));
  } catch (e) {
    sendError(res, e, "Не удалось создать заказ", e.status || 400);
  }
}

async function list(req, res) {
  try {
    const filter = {};
    if (req.user.role === "customer") {
      filter.user = req.user._id;
    }
    const status = asQueryString(req.query.status, 40);
    if (status) {
      if (!Order.ORDER_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Некорректный статус" });
      }
      filter.status = status;
    }

    const orders = await Order.find(filter)
      .populate("user", "name email phone")
      .populate("items.product", "name slug")
      .populate("items.service", "name slug")
      .sort({ createdAt: -1 });

    res.json(orders.map((order) => sanitizeOrder(order, req.user)));
  } catch (e) {
    sendError(res, e, "Не удалось загрузить заказы");
  }
}

async function getOne(req, res) {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email phone")
      .populate("items.product", "name slug")
      .populate("items.service", "name slug");

    if (!order) return res.status(404).json({ message: "Заказ не найден" });

    const orderUserId = order.user?._id || order.user;
    if (req.user.role === "customer" && String(orderUserId || "") !== req.user._id.toString()) {
      return res.status(403).json({ message: "Нет доступа к этому заказу" });
    }

    res.json(sanitizeOrder(order, req.user));
  } catch (e) {
    sendError(res, e, "Не удалось загрузить заказ");
  }
}

async function updateStatus(req, res) {
  try {
    const status = typeof req.body.status === "string" ? req.body.status : "";
    if (!Order.ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `status должен быть одним из: ${Order.ORDER_STATUSES.join(", ")}`,
      });
    }
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Заказ не найден" });

    order.status = status;
    if (req.body.adminNote !== undefined) order.adminNote = clip(req.body.adminNote, 1000);

    order.items.forEach((item) => {
      item.status = status;
    });

    await order.save();
    res.json(order);
  } catch (e) {
    sendError(res, e, "Не удалось обновить статус", e.status || 400);
  }
}

async function updateItemStatus(req, res) {
  try {
    const status = typeof req.body.status === "string" ? req.body.status : "";
    if (!Order.ITEM_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `status должен быть одним из: ${Order.ITEM_STATUSES.join(", ")}`,
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Заказ не найден" });

    const item = order.items.id(req.params.itemId);
    if (!item) return res.status(404).json({ message: "Позиция не найдена" });

    item.status = status;
    if (req.body.statusNote !== undefined) item.statusNote = clip(req.body.statusNote, 500);

    const statuses = order.items.map((entry) => entry.status);
    if (statuses.every((value) => value === "cancelled")) order.status = "cancelled";
    else if (statuses.every((value) => value === "done" || value === "cancelled")) order.status = "done";
    else if (statuses.some((value) => value === "processing" || value === "ready")) order.status = "processing";
    else if (statuses.some((value) => value === "confirmed")) order.status = "confirmed";

    await order.save();
    res.json(order);
  } catch (e) {
    sendError(res, e, "Не удалось обновить позицию", e.status || 400);
  }
}

async function updateItems(req, res) {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Заказ не найден" });

    const previousStatus = new Map(order.items.map((item) => [String(item._id), item.status]));
    const mapped = await mapOrderItems(req.body.items);
    order.items = mapped.map((item, index) => {
      const prev = req.body.items[index]?._id ? previousStatus.get(String(req.body.items[index]._id)) : null;
      return { ...item, status: prev || "new" };
    });

    const nextPhone =
      req.body.customerPhone && isValidPhone(req.body.customerPhone)
        ? req.body.customerPhone
        : order.customerPhone;
    const nextName = clip(req.body.customerName, 80) || order.customerName;
    const customer = await upsertCustomer({
      name: nextName,
      phone: nextPhone,
      overwriteExisting: true,
    });
    order.customer = customer._id;
    order.customerName = customer.name;
    order.customerPhone = customer.phone;
    order.discountPercent = Math.min(100, Math.max(0, Number(customer.discount) || 0));
    if (typeof req.body.source === "string" && req.body.source.trim()) {
      order.source = clip(req.body.source, 40);
    }
    await order.save();
    res.json(order);
  } catch (e) {
    sendError(res, e, "Не удалось обновить заказ", e.status || 400);
  }
}

async function remove(req, res) {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ message: "Заказ не найден" });
    res.json({ message: "Удалено", id: order._id });
  } catch (e) {
    sendError(res, e, "Не удалось удалить заказ");
  }
}

module.exports = {
  create,
  list,
  getOne,
  updateStatus,
  updateItemStatus,
  updateItems,
  remove,
  canUseCustomerDiscount,
};
